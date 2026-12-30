// The node kinds of the repository the kit judges. Naive has some and most repositories have none, so the kit asks the
// repository instead of importing them: `kinds` in daedalus.manifest.json names the module that registers them.
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { Effect } from "effect";
import type { KindId, RegisteredKind } from "../../statechart/src/machine.ts";
import { CannotRun } from "../../effect-base/src/errors.ts";
import { Files, readJson } from "../../effect-base/src/fs.ts";
import { describe } from "../../effect-base/src/run.ts";
import type { RecordKind } from "./checks/shared-gap-rows.ts";

/** What the module exports: every kind, the ones generated from a record's schema, and each kind's table by its id. */
export interface NodeKinds {
  readonly KINDS: readonly { readonly id: string }[];
  readonly BLOCK_KINDS: readonly RecordKind[];
  readonly REGISTERED: ReadonlyMap<KindId, RegisteredKind>;
}

export const NO_KINDS: NodeKinds = { KINDS: [], BLOCK_KINDS: [], REGISTERED: new Map() };

/** The kinds `root` registers, or none when its manifest names no module. A module that is named and can't be read stops the check. */
export const nodeKinds = Effect.fn("nodeKinds")(function* (root: string): Effect.fn.Return<NodeKinds, CannotRun, "kernel/Files"> {
  const fs = yield* Files, manifest = join(root, "daedalus.manifest.json");
  if (!(yield* fs.exists(manifest))) return NO_KINDS;
  const read = (yield* readJson(manifest).pipe(Effect.mapError((e) => new CannotRun({ message: `daedalus.manifest.json: ${describe(e)}`, cause: e })))) as { readonly kinds?: unknown };
  if (read.kinds === undefined) return NO_KINDS;
  const named = String(read.kinds);
  const found = yield* Effect.tryPromise({
    try: () => import(pathToFileURL(join(root, named)).href) as Promise<Partial<NodeKinds>>,
    catch: (cause) => new CannotRun({ message: `${named}, the node kinds daedalus.manifest.json names, can't be loaded: ${cause instanceof Error ? cause.message : String(cause)}`, cause }),
  });
  const { KINDS, BLOCK_KINDS, REGISTERED } = found;
  if (KINDS === undefined || BLOCK_KINDS === undefined || REGISTERED === undefined) return yield* new CannotRun({ message: `${named} has to export KINDS, BLOCK_KINDS and REGISTERED` });
  return { KINDS, BLOCK_KINDS, REGISTERED };
});
