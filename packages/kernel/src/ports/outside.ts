// Storage outside the host, where a line is safe from whatever happens to the host. It is three calls over named texts,
// so every rule about lines stays in `timeline-shipping.ts`. What a name holds never changes: no call replaces or removes.

import { randomUUID } from "node:crypto";
import { dirname, join } from "node:path";
import { Context, Effect, Layer } from "effect";
import { Files, type FilesShape } from "./fs.ts";
import { StoreFailed } from "./timeline.ts";

export interface OutsideShape {
  /** Stores a text under a name that holds none, and says whether it did. A failure says nothing: the text may be there, or may still arrive. */
  readonly putIfAbsent: (name: string, text: string) => Effect.Effect<boolean, StoreFailed>;
  readonly get: (name: string) => Effect.Effect<string | null, StoreFailed>;
  /** A page of the names under a folder that sort after this one, in order. Empty only when none is left. */
  readonly list: (folder: string, after: string) => Effect.Effect<readonly string[], StoreFailed>;
}
export const Outside = Context.Service<"kernel/Outside", OutsideShape>("kernel/Outside");

export const failed = (op: string) => (cause: unknown) => new StoreFailed({ op: `outside ${op}`, cause });
/** A call to storage outside that must answer in this time. What it asked for may still happen after that. */
export const within = (millis: number) => <A, E>(op: string, call: Effect.Effect<A, E>) =>
  Effect.timeoutOrElse(call, { duration: millis, orElse: () => Effect.fail(new StoreFailed({ op, cause: `no answer in ${millis} ms` })) });
const under = (folder: string, after: string) => (name: string): boolean => name.startsWith(`${folder}/`) && name > after;

/** Outside storage in memory. Two layers over one map are one storage, as two lives of a host see it. */
export const memoryOutside = (held: Map<string, string> = new Map(), page = 1000) => Layer.succeed(Outside, {
  putIfAbsent: (name, text) => Effect.sync(() => !held.has(name) && held.set(name, text) === held),
  get: (name) => Effect.sync(() => held.get(name) ?? null),
  list: (folder, after) => Effect.sync(() => [...held.keys()].filter(under(folder, after)).sort().slice(0, page)),
});

/** Takes a name in a folder once, and says whether it did: a link never replaces a file. */
export const linkOnce = Effect.fnUntraced(function* (fs: FilesShape, dir: string, name: string, body: string | Buffer) {
  const target = join(dir, name), draft = join(dir, dirname(name), `.${randomUUID()}`);
  return yield* fs.writeText(draft, body).pipe(
    Effect.andThen(fs.link(draft, target)),
    Effect.as(true),
    Effect.catch((e) => fs.exists(target).pipe(Effect.flatMap((taken) => (taken ? Effect.succeed(false) : Effect.fail(failed("put")(e)))))),
    Effect.ensuring(fs.remove(draft).pipe(Effect.ignore)),
  );
});

/** Outside storage in a folder, for a laptop and for tests over real files. */
export const folderOutside = (dir: string, page = 1000) => Layer.effect(Outside, Effect.gen(function* () {
  const fs = yield* Files;
  return {
    putIfAbsent: (name, text) => linkOnce(fs, dir, name, text),
    get: (name) => fs.readText(join(dir, name)).pipe(Effect.catchTag("NotFound", () => Effect.succeed(null)), Effect.mapError(failed("get"))),
    list: (folder, after) => fs.list(join(dir, folder)).pipe(
      Effect.map((files) => files.filter((f) => !f.startsWith(".")).map((f) => `${folder}/${f}`).filter(under(folder, after)).sort().slice(0, page)),
      Effect.mapError(failed("list"))),
  };
}));

/** What is used of a Cloudflare R2 binding. */
export interface Bucket {
  /** Null when the condition did not hold and nothing was stored. */
  readonly put: (key: string, value: string, options: { readonly onlyIf: Headers }) => Promise<object | null>;
  readonly get: (key: string) => Promise<{ readonly text: () => Promise<string> } | null>;
  readonly list: (options: { readonly prefix: string; readonly startAfter?: string; readonly cursor?: string; readonly limit: number }) =>
    Promise<{ readonly objects: readonly { readonly key: string }[]; readonly truncated: boolean; readonly cursor?: string }>;
}
/** A call to a bucket. */
export const ask = <A>(op: string, call: () => Promise<A>) => Effect.tryPromise({ try: call, catch: failed(op) });
/** R2 checks this condition of a put as it commits it. */
export const ifAbsent = () => ({ onlyIf: new Headers({ "If-None-Match": "*" }) });
/** A page of the keys under a prefix that sort after this one. */
export const keysAfter = Effect.fnUntraced(function* (bucket: Pick<Bucket, "list">, prefix: string, after: string, limit: number) {
  let cursor: string | undefined;
  for (;;) {
    const from = cursor !== undefined ? { cursor } : after === "" ? {} : { startAfter: after };
    const got = yield* ask("list", () => bucket.list({ prefix, limit, ...from }));
    // R2 may answer a page with no name in it and more to come.
    if (got.objects.length > 0 || !got.truncated || got.cursor === undefined) return got.objects.map((o) => o.key);
    cursor = got.cursor;
  }
});
/** Outside storage in an R2 bucket, every name under this prefix. A read or a list sees every put that was answered. */
export const r2Outside = (bucket: Bucket, prefix: string, page = 1000) => Layer.succeed(Outside, {
  putIfAbsent: (name, text) => ask("put", () => bucket.put(prefix + name, text, ifAbsent())).pipe(Effect.map((stored) => stored !== null)),
  get: (name) => ask("get", () => bucket.get(prefix + name).then((found) => found && found.text())),
  list: (folder, after) => keysAfter(bucket, `${prefix}${folder}/`, after && prefix + after, page).pipe(Effect.map((keys) => keys.map((k) => k.slice(prefix.length)))),
});
