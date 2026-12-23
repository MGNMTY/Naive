// The key store of one executable model: every key that opens or marks something it keeps. A name is a person's
// (`person/<id>`), the model's own (`business`) or a lookup's. The keys that sign acts are never here.

import { randomBytes } from "node:crypto";
import { Context, Data, Effect, Layer } from "effect";
import type { StoreFailed } from "./timeline.ts";

/** Nothing can be encrypted or opened under this key. `destroyed` is final. `missing` says only that it is not here now, never
 *  that its person was erased: that is on the timeline. */
export class KeyUnavailable extends Data.TaggedError("KeyUnavailable")<{ readonly key: string; readonly why: "destroyed" | "missing" }> {}

/** What a name holds. Destroying a key writes the word, so nothing (null) always means "not here yet". */
export type HeldKey = Uint8Array | "destroyed" | null;
export interface KeysShape {
  readonly get: (name: string) => Effect.Effect<HeldKey, StoreFailed>;
  /** Makes the key of a name that has none. A key that was made and is not here yet, or was destroyed, is not made again.
   *  It cannot know whether a line is already under this key, so it is asked for only with the act that brings the name in. */
  readonly make: (name: string) => Effect.Effect<void, KeyUnavailable | StoreFailed>;
  readonly destroy: (name: string) => Effect.Effect<void, StoreFailed>;
  /** The keys of lookups, which are made and destroyed often and share one entry. */
  readonly lookups: {
    /** Makes a key no lookup had before, and gives its name. */
    readonly make: Effect.Effect<string, StoreFailed>;
    /** Destroys every key made here but these, for good. */
    readonly keepOnly: (names: readonly string[]) => Effect.Effect<void, StoreFailed>;
  };
}
export const Keys = Context.Service<"kernel/Keys", KeysShape>("kernel/Keys");

export const LOOKUP = "lookup/";
/** The keys in a map, for tests and a laptop. Two layers over one map are one store, as two lives of a host see it. */
export const memoryKeys = (held: Map<string, Uint8Array | "destroyed"> = new Map()) => Layer.succeed(Keys, {
  get: (name) => Effect.sync(() => held.get(name) ?? null),
  make: (name) => Effect.suspend(() => {
    if (held.get(name) === "destroyed") return Effect.fail(new KeyUnavailable({ key: name, why: "destroyed" }));
    if (!held.has(name)) held.set(name, randomBytes(32));
    return Effect.void;
  }),
  destroy: (name) => Effect.sync(() => { held.set(name, "destroyed"); }),
  lookups: {
    make: Effect.sync(() => { const name = `${LOOKUP}${held.size}`; held.set(name, randomBytes(32)); return name; }),
    keepOnly: (names) => Effect.sync(() => { for (const name of held.keys()) if (name.startsWith(LOOKUP) && !names.includes(name)) held.set(name, "destroyed"); }),
  },
});
