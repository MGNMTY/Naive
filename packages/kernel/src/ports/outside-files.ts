// Files outside the host, each under its name in `files/`. It is a port of its own beside `Outside`, because these can be
// removed and a line never can: whoever ships lines holds nothing that removes anything.

import { join } from "node:path";
import { Context, Effect, Layer } from "effect";
import { Files } from "./fs.ts";
import { ask, type Bucket, failed, ifAbsent, keysAfter, linkOnce } from "./outside.ts";
import type { StoreFailed } from "./timeline.ts";

export interface OutsideFilesShape {
  /** Stores bytes under a name that holds none, and says whether it did. A failure says nothing: the bytes may be there, or may still arrive. */
  readonly putIfAbsent: (name: string, bytes: Uint8Array) => Effect.Effect<boolean, StoreFailed>;
  readonly get: (name: string) => Effect.Effect<Uint8Array | null, StoreFailed>;
  /** A page of the names that sort after this one, in order. Empty only when none is left. */
  readonly list: (after: string) => Effect.Effect<readonly string[], StoreFailed>;
  /** Removes what the name holds, if anything. After a failure it may still happen, at any later time. */
  readonly remove: (name: string) => Effect.Effect<void, StoreFailed>;
}
export const OutsideFiles = Context.Service<"kernel/OutsideFiles", OutsideFilesShape>("kernel/OutsideFiles");

const FOLDER = "files";

/** Files in memory. Two layers over one map are one storage. */
export const memoryOutsideFiles = (held: Map<string, Uint8Array> = new Map(), page = 1000) => Layer.succeed(OutsideFiles, {
  putIfAbsent: (name, bytes) => Effect.sync(() => !held.has(name) && held.set(name, new Uint8Array(bytes)) === held),
  get: (name) => Effect.sync(() => { const bytes = held.get(name); return bytes ? new Uint8Array(bytes) : null; }),
  list: (after) => Effect.sync(() => [...held.keys()].filter((n) => n > after).sort().slice(0, page)),
  remove: (name) => Effect.sync(() => { held.delete(name); }),
});

/** Files in a folder, for a laptop and for tests over real files. */
export const folderOutsideFiles = (dir: string, page = 1000) => Layer.effect(OutsideFiles, Effect.gen(function* () {
  const fs = yield* Files, at = join(dir, FOLDER);
  return {
    putIfAbsent: (name, bytes) => linkOnce(fs, at, name, Buffer.from(bytes)),
    get: (name) => fs.readBytes(join(at, name)).pipe(Effect.catchTag("NotFound", () => Effect.succeed(null)), Effect.mapError(failed("get"))),
    list: (after) => fs.list(at).pipe(Effect.map((names) => names.filter((n) => !n.startsWith(".") && n > after).sort().slice(0, page)), Effect.mapError(failed("list"))),
    remove: (name) => fs.remove(join(at, name)).pipe(Effect.mapError(failed("remove"))),
  };
}));

/** What is used of a Cloudflare R2 binding. */
export interface FileBucket extends Pick<Bucket, "list"> {
  readonly put: (key: string, value: Uint8Array, options: { readonly onlyIf: Headers }) => Promise<object | null>;
  readonly get: (key: string) => Promise<{ readonly arrayBuffer: () => Promise<ArrayBuffer> } | null>;
  readonly delete: (key: string) => Promise<void>;
}
/** Files in an R2 bucket, every name under this prefix and `files/`. */
export const r2OutsideFiles = (bucket: FileBucket, prefix: string, page = 1000) => {
  const at = `${prefix}${FOLDER}/`;
  return Layer.succeed(OutsideFiles, {
    putIfAbsent: (name, bytes) => ask("put", () => bucket.put(at + name, bytes, ifAbsent())).pipe(Effect.map((stored) => stored !== null)),
    get: (name) => ask("get", () => bucket.get(at + name).then((found) => found && found.arrayBuffer().then((b) => new Uint8Array(b)))),
    list: (after) => keysAfter(bucket, at, after && at + after, page).pipe(Effect.map((keys) => keys.map((k) => k.slice(at.length)))),
    remove: (name) => ask("remove", () => bucket.delete(at + name)),
  });
};
