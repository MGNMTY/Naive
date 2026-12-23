#!/usr/bin/env node
// The Naive platform on this machine: the real Worker in Cloudflare's own runtime (workerd, through miniflare), with a
// real D1 database that is empty at each start. Its secrets are made at the start and kept in memory. Mail goes to the
// runtime's own simulation of Cloudflare Email Service, which puts each letter in a file, and this module reads them.
//
//   node packages/hosted/local/platform.ts [--port 8787]
//
// Then, in another terminal: NAIVE_PLATFORM_URL=http://localhost:8787 naive sign-up
import { rm } from "node:fs/promises";
import { Console, Effect, Redacted, type Scope } from "effect";
import { Log, LogLevel, Miniflare } from "miniflare";
import { CannotRun } from "../../kernel/src/ports/errors.ts";
import { Files } from "../../kernel/src/ports/fs.ts";
import { runMain } from "../../kernel/src/ports/run.ts";
import type { Database } from "../src/accounts/limits.ts";
import { buildWorker } from "./build.ts";
import { MIGRATIONS } from "./migrations.ts";
import { localKeys } from "./secrets.ts";

export type Letter = { readonly to: string; readonly subject: string; readonly text: string };
export type LocalPlatform = {
  readonly origin: string;
  readonly port: number;
  readonly database: Database;
  /** Every letter sent so far, oldest first, as its reader sees it. */
  readonly letters: Effect.Effect<readonly Letter[]>;
  /** What the Worker logged. */
  readonly log: readonly string[];
};

const attempt = <A>(what: string, call: () => Promise<A>): Effect.Effect<A, CannotRun> => Effect.tryPromise({ try: call, catch: (cause) => new CannotRun({ message: `${what}${cause instanceof Error ? `: ${cause.message}` : ""}`, cause }) });

export const startPlatform = Effect.fn("hosted/startPlatform")(function* (options: { readonly port?: number; /** How much one connection may ask for in a minute. The live number is 10 (wrangler.jsonc). */ readonly perMinute?: number }): Effect.fn.Return<LocalPlatform, CannotRun, "kernel/Files" | Scope.Scope> {
  const files = yield* Files;
  const keys = yield* localKeys;
  const script = yield* buildWorker("local");
  const port = options.port ?? 20_000 + Math.floor(Math.random() * 20_000);
  const origin = `http://localhost:${port}`;
  const temp = yield* files.makeTempDirectory("naive-platform-").pipe(Effect.mapError((cause) => new CannotRun({ message: "no temporary folder", cause })));
  yield* Effect.addFinalizer(() => attempt("clean up", () => rm(temp, { recursive: true, force: true })).pipe(Effect.ignore));
  const log: string[] = [];
  const posted: { to: string; subject: string; file: string }[] = [];
  const heard = (message: string): void => {
    const letter = /^To: (?<to>.*)\nSubject: (?<subject>.*)\n[^]*^Text: (?<file>.*)$/m.exec(message)?.groups;
    if (letter) posted.push({ to: letter["to"]!, subject: letter["subject"]!, file: letter["file"]! });
    else log.push(message);
  };
  const text = (value: string) => ({ type: "text" as const, value });
  const runtime = yield* Effect.acquireRelease(
    Effect.sync(() => new Miniflare({
      port, host: "localhost", resourceTmpPath: temp,
      log: new class extends Log { override log(message: string): void { heard(message); } }(LogLevel.INFO),
      handleStructuredLogs: ({ message }: { message: string }) => void log.push(message),
      workers: [{ config: {
        name: "naive-platform", compatibilityDate: "2026-12-01", compatibilityFlags: ["nodejs_compat"],
        manifest: { mainModule: "index.mjs", modules: { "index.mjs": { type: "esm", contents: script } } },
        env: {
          PLATFORM_ORIGIN: text(origin), PASSKEY_DOMAIN: text("localhost"), MAIL_FROM: text("codes@naive.example"),
          ACCOUNTS_SECRET: text(Redacted.value(keys.accounts)), ADDRESS_KEY: text(Redacted.value(keys.address)), TOKEN_SIGNING_KEY: text(Redacted.value(keys.signing)),
          ACCOUNTS: { type: "d1", id: "accounts" }, EMAIL: { type: "send-email" },
          PER_CONNECTION: { type: "rate-limit", namespace: "1", simple: { limit: options.perMinute ?? 10, period: 60 } },
        },
      } }],
    } as unknown as ConstructorParameters<typeof Miniflare>[0])),
    (m) => attempt("stop", () => m.dispose()).pipe(Effect.ignore),
  );
  yield* attempt("the Worker did not start", () => runtime.ready);
  const database = yield* attempt("no accounts database", () => runtime.getD1Database("ACCOUNTS")) as unknown as Effect.Effect<Database, CannotRun>;
  for (const name of ["0001_better_auth.sql", "0002_platform.sql"]) {
    const sql = yield* files.readText(`${MIGRATIONS}/${name}`).pipe(Effect.mapError((cause) => new CannotRun({ message: `no migration ${name}`, cause })));
    for (const statement of sql.replace(/^--.*$/gm, "").split(";").map((s) => s.trim()).filter(Boolean)) yield* attempt(name, () => database.prepare(statement).run());
  }
  const letters = Effect.forEach(posted, ({ to, subject, file }) => files.readText(file).pipe(Effect.map((body) => ({ to, subject, text: body })))).pipe(Effect.orDie);
  return { origin, port, database, letters, log };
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
