#!/usr/bin/env node
// The Naive platform on this machine: the real Worker and its boxes in Cloudflare's own runtime (workerd, through miniflare),
// with a real D1 database, Durable Objects, R2 and Workers KV, all empty at each start and in one temporary folder. Its secrets
// are made at the start and kept in memory. Mail goes to the runtime's own simulation of Cloudflare Email Service, which puts
// each letter in a file, and this module reads them.
//
//   node packages/hosted/local/platform.ts [--port 8787]
//
// Then, in another terminal: NAIVE_PLATFORM_URL=http://localhost:8787 naive sign-up
import { rm } from "node:fs/promises";
import { join } from "node:path";
import { Console, Effect, Redacted, type Scope } from "effect";
import { Log, LogLevel, Miniflare } from "miniflare";
import { CannotRun } from "../../kernel/src/ports/errors.ts";
import { Files } from "../../kernel/src/ports/fs.ts";
import { runMain } from "../../kernel/src/ports/run.ts";
import type { Site } from "../src/accounts/settings.ts";
import type { Database } from "../src/accounts/rows.ts";
import { buildWorker, type Entry, SETTINGS } from "./build.ts";
import { MIGRATIONS } from "./migrations.ts";
import { localKeys, type Secrets } from "./secrets.ts";

export type Letter = { readonly to: string; readonly subject: string; readonly text: string };
export type LocalPlatform = {
  readonly origin: string;
  readonly port: number;
  /** The accounts database as it is now. */
  readonly database: () => Database;
  /** Stops the whole runtime and starts it again over what it stored, as a deploy or a crash does. */
  readonly restart: Effect.Effect<void, CannotRun>;
  /** Asks the Worker under its own name, whatever address this machine gives it. */
  readonly ask: (path: string, init: { readonly method: string; readonly headers?: Readonly<Record<string, string>>; readonly body?: string }) => Promise<Response>;
  /** What was made at the start, for a test that signs somebody in without a browser. */
  readonly secrets: Secrets;
  /** Every letter sent so far, oldest first, as its reader sees it. */
  readonly letters: Effect.Effect<readonly Letter[]>;
  /** The folder that holds everything this platform stored: the database, the objects' own, R2 and the key store. */
  readonly kept: string;
  /** What the Worker logged. */
  readonly log: readonly string[];
};

const attempt = <A>(what: string, call: () => Promise<A>): Effect.Effect<A, CannotRun> => Effect.tryPromise({ try: call, catch: (cause) => new CannotRun({ message: `${what}${cause instanceof Error ? `: ${cause.message}` : ""}`, cause }) });

export const startPlatform = Effect.fn("hosted/startPlatform")(function* (options: { readonly port?: number; /** How much one connection may ask for in a minute. The live number is 10 (wrangler.jsonc). */ readonly perMinute?: number; /** Which Worker: the one for one machine, or the one a test can look inside. */ readonly entry?: Extract<Entry, "local" | "lab">; /** Where it says it is. This machine, unless a test asks it under another name. */ readonly site?: Site }): Effect.fn.Return<LocalPlatform, CannotRun, "kernel/Files" | Scope.Scope> {
  const files = yield* Files;
  const keys = yield* localKeys;
  const script = yield* buildWorker(options.entry ?? "local");
  const port = options.port ?? 20_000 + Math.floor(Math.random() * 20_000);
  const { origin, passkeyDomain }: Site = options.site ?? { origin: `http://localhost:${port}`, passkeyDomain: "localhost" };
  const temp = yield* files.makeTempDirectory("naive-platform-").pipe(Effect.mapError((cause) => new CannotRun({ message: "no temporary folder", cause })));
  yield* Effect.addFinalizer(() => attempt("clean up", () => rm(temp, { recursive: true, force: true })).pipe(Effect.ignore));
  const log: string[] = [];
  const posted: { to: string; subject: string; file: string; text?: string }[] = [];
  const heard = (message: string): void => {
    const letter = /^To: (?<to>.*)\nSubject: (?<subject>.*)\n[^]*^Text: (?<file>.*)$/m.exec(message)?.groups;
    if (letter) posted.push({ to: letter["to"]!, subject: letter["subject"]!, file: letter["file"]! });
    else log.push(message);
  };
  const text = (value: string) => ({ type: "text" as const, value });
  const bucket = (name: string) => ({ type: "r2" as const, name });
  const start = attempt("the Worker did not start", () => {
    const runtime = new Miniflare({
      port, host: "localhost", resourceTmpPath: join(temp, "tmp"), resourcePersistencePath: join(temp, "kept"),
      log: new class extends Log { override log(message: string): void { heard(message); } }(LogLevel.INFO),
      handleStructuredLogs: ({ message }: { message: string }) => void log.push(message),
      workers: [{ config: {
        name: "naive-platform", compatibilityDate: SETTINGS.compatibility_date, compatibilityFlags: SETTINGS.compatibility_flags,
        exports: { Box: { type: "durable-object", storage: "sqlite" } },
        manifest: { mainModule: "index.mjs", modules: { "index.mjs": { type: "esm", contents: script } } },
        env: {
          PLATFORM_ORIGIN: text(origin), PASSKEY_DOMAIN: text(passkeyDomain), MAIL_FROM: text("signin@naive.example"),
          ACCOUNTS_SECRET: text(Redacted.value(keys.accounts)), ADDRESS_KEY: text(Redacted.value(keys.address)), TOKEN_SIGNING_KEY: text(Redacted.value(keys.signing)),
          KEYS_MASTER: text(Redacted.value(keys.master)),
          BOXES: { type: "durable-object", worker: "naive-platform", exportName: "Box" }, KEYS: { type: "kv", id: "keys" }, LINES_EU: bucket("lines-eu"), LINES_US: bucket("lines-us"),
          ACCOUNTS: { type: "d1", id: "accounts" }, EMAIL: { type: "send-email" },
          PER_CONNECTION: { type: "rate-limit", namespace: "1", simple: { limit: options.perMinute ?? 10, period: 60 } },
        },
      } }],
    } as unknown as ConstructorParameters<typeof Miniflare>[0]);
    return runtime.ready.then(() => runtime.getD1Database("ACCOUNTS")).then((database) => ({ runtime, database: database as unknown as Database }));
  });
  let now = yield* start;
  const stop = Effect.suspend(() => attempt("the Worker did not stop", () => now.runtime.dispose()));
  yield* Effect.addFinalizer(() => stop.pipe(Effect.ignore));
  for (const name of (yield* files.list(MIGRATIONS).pipe(Effect.mapError((cause) => new CannotRun({ message: "no migrations", cause })))).filter((n) => n.endsWith(".sql"))) {
    const sql = yield* files.readText(`${MIGRATIONS}/${name}`).pipe(Effect.mapError((cause) => new CannotRun({ message: `no migration ${name}`, cause })));
    for (const statement of sql.replace(/^--.*$/gm, "").split(";").map((s) => s.trim()).filter(Boolean)) yield* attempt(name, () => now.database.prepare(statement).run());
  }
  // The runtime drops its letters when it stops, so each text is kept here once it was read.
  const letters = Effect.forEach(posted, (letter) => (letter.text === undefined ? Effect.map(files.readText(letter.file), (body) => { letter.text = body; }) : Effect.void).pipe(Effect.map(() => ({ to: letter.to, subject: letter.subject, text: letter.text ?? "" })))).pipe(Effect.orDie);
  return { origin, port, kept: join(temp, "kept"), database: () => now.database, letters, log, secrets: keys, ask: (path, init) => now.runtime.dispatchFetch(`${origin}${path}`, init) as unknown as Promise<Response>, restart: letters.pipe(Effect.andThen(stop), Effect.andThen(Effect.map(start, (again) => { now = again; }))) };
});
if (import.meta.url === `file://${process.argv[1]}`) {
  const flag = process.argv.indexOf("--port");
  await runMain(Effect.scoped(Effect.gen(function* () {
    const here = yield* startPlatform({ port: flag === -1 ? 8787 : Number(process.argv[flag + 1]) });
    yield* Console.log(`The Naive platform is on this machine at ${here.origin}. It forgets everything when it stops (Control C).`);
    yield* Console.log(`In another terminal:\n\n  NAIVE_PLATFORM_URL=${here.origin} node packages/naive/src/interfaces/cli/naive.ts sign-up\n\nThe mail it sends shows up here.`);
    let shown = 0;
    while (true) {
      const all = yield* here.letters;
      for (const letter of all.slice(shown)) yield* Console.log(`\n--- mail: ${letter.subject}\n${letter.text}\n---`);
      shown = all.length;
      yield* Effect.sleep("300 millis");
    }
  })));
}
