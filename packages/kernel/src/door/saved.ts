// The model's last fold, kept between acts and between starts, so an act costs what landed since and not the whole
// history. It is a cache and never a fact: the timeline alone says how the model stands. Gone, cut short, edited or out
// of date, it is not read, the lines are folded from the first, and every answer is the same, only slower.
//
// It holds what the nodes say, so each erasure ends it. It is kept under the last tombstone on the timeline, its
// `mark`, and sealed under a key of that mark's own, which the next erasure destroys. So no copy of an old one, in this
// folder or in a backup of it, gives anybody back.

import { isDeepStrictEqual } from "node:util";
import { Effect, Ref } from "effect";
import type { NodeId } from "../machine/machine.ts";
import type { FilesShape } from "../ports/fs.ts";
import type { Keyring } from "../ports/keyring.ts";
import { openText, signText, type Signs } from "../ports/timeline-proofs.ts";
import { StoreFailed, type Line } from "../ports/timeline.ts";
import { isPrefix, sealPart, tombstonesIn, unsealPart, type Folded, type Folding } from "../reads/index.ts";

/**
 * Where a host keeps the text. A reader whose lines stop before the door's has its own: with the door's every answer is
 * still right, and each of the two makes the other fold from the first line again.
 */
export interface SavedStore {
  readonly read: Effect.Effect<string | null, StoreFailed>;
  readonly write: (text: string) => Effect.Effect<void, StoreFailed>;
  /** Removes the text, and what a write that stopped halfway left of one. */
  readonly drop: Effect.Effect<void, StoreFailed>;
}
interface Keeps { readonly store: SavedStore; /** The host's key, which signs the text. */ readonly signs: Signs; /** The host's keyring, which holds the key the text is sealed under. */ readonly keys: Keyring }
export interface Saved extends Keeps { /** How many lines land between two texts. */ readonly every: number; readonly held: Ref.Ref<Held> }
/** `written` is the last line of the text in the store. Null before this process has looked. */
interface Held { readonly mark: string; readonly folded: Folded | null; readonly written: number | null }

/** A start folds at most about this many lines. */
export const SAVE_EVERY = 1_000;

export const savedIn = ({ every = SAVE_EVERY, ...keeps }: Keeps & { readonly every?: number | undefined }): Saved => ({ ...keeps, every, held: Ref.makeUnsafe<Held>({ mark: "", folded: null, written: null }) });
/** One file. A text is written under another name and then renamed, so a reader sees a whole one. */
export const savedFile = (fs: FilesShape, path: string): SavedStore => {
  const failed = (cause: unknown) => new StoreFailed({ op: "saved state", cause });
  return {
    read: fs.readText(path).pipe(Effect.catchTag("NotFound", () => Effect.succeed(null)), Effect.mapError(failed)),
    write: (text) => fs.writeText(`${path}.new`, text).pipe(Effect.andThen(fs.rename(`${path}.new`, path)), Effect.mapError(failed)),
    drop: Effect.andThen(fs.remove(path), fs.remove(`${path}.new`)).pipe(Effect.mapError(failed)),
  };
};

const FIRST = "first";
/** The last tombstone on a timeline. Under another mark nothing kept is read, so somebody erased is gone from the next answer. A release needs no mark: each node is kept under its kind's table, so only the kinds a release changes are folded again. */
export const markOf = (all: readonly Line[]): string => tombstonesIn(all).at(-1)?.hash ?? FIRST;
/** The keyring's name for the key of a mark. Nobody's id holds a `#`, so no word of a person is ever sealed under one. */
const keyName = (mark: string): string => `saved-state#${mark}`;

/** Moved up when what a fold holds changes. */
const FORMAT = "saved state 2";
/** A node whose state does not come back from text as it was is written as one to fold again. */
const asText = ({ nodes, ...rest }: Folded): string => {
  const kept = JSON.parse(JSON.stringify([...nodes])) as [NodeId, Folding][];
  let i = 0;
  for (const [, n] of nodes) { if (!isDeepStrictEqual(kept[i]![1], n)) kept[i]![1] = { ...kept[i]![1], machine: "not kept" }; i++; }
  return JSON.stringify({ ...rest, nodes: kept });
};
/** Null for anything but a whole text this host signed and sealed under this mark. Its signature is what says so, so nothing in it is checked again. */
const reading = Effect.fnUntraced(function* ({ store, signs, keys }: Saved, mark: string) {
  const { body, ours } = openText(signs, FORMAT, (yield* store.read) ?? "");
  if (!ours) return null;
  const key = yield* keys.keyOf(keyName(mark));
  if (key === null || key === "destroyed") return null;
  // Under another mark's key it does not open.
  const { nodes, ...rest } = JSON.parse((yield* Effect.try(() => unsealPart(body, key))).text) as Omit<Folded, "nodes"> & { nodes: [NodeId, Folding][] };
  return { ...rest, nodes: new Map(nodes) } satisfies Folded;
});

/** What was folded last under this mark, or null. A store that fails to give its text is one that has none. */
export const heldBy = Effect.fnUntraced(function* (saved: Saved, mark: string) {
  const had = yield* Ref.get(saved.held);
  if (had.written !== null) return had.mark === mark ? had.folded : null;
  const folded = yield* reading(saved, mark).pipe(Effect.orElseSucceed(() => null));
  yield* Ref.update(saved.held, (now) => (now.written === null ? { mark, folded, written: folded?.through ?? 0 } : now));
  return folded;
});
/** Keeps a fold of these lines for the next read, unless another of the same lines and a later time is kept already. */
export const hold = (saved: Saved, mark: string, folded: Folded, lines: readonly Line[]) => Ref.update(saved.held, (now) =>
  (now.mark === mark && now.folded && now.folded.clock > folded.clock && isPrefix(now.folded, lines) ? now : { mark, folded, written: now.mark === mark ? Math.min(now.written ?? 0, folded.through) : 0 }));
/** Writes the text once enough lines have landed since the last. The act it follows has landed, so a store that fails fails nothing: the next act tries again. */
export const writeWhenDue = Effect.fnUntraced(function* (saved: Saved) {
  const { mark, folded, written } = yield* Ref.get(saved.held);
  if (!folded || folded.through - (written ?? 0) < saved.every) return;
  yield* Effect.gen(function* () {
    // Somebody was erased since this was folded, so no key is made for it any more and it is not written.
    const key = yield* saved.keys.make(keyName(mark));
    if (key === "destroyed") return;
    yield* saved.store.write(signText(saved.signs, FORMAT, sealPart({ salt: mark, text: asText(folded) }, key)));
    yield* Ref.update(saved.held, (now) => ({ ...now, written: folded.through }));
  }).pipe(Effect.ignore);
});
/** Lets go of what is kept, so the next act folds from the first line and the text is written anew. */
export const forget = (saved: Saved) => Ref.update(saved.held, (now): Held => ({ ...now, folded: null, written: 0 }));
/** Ends what was kept before each of these tombstones: its key first, which makes every copy unreadable, then the text. `all` is the whole timeline. A text of after the last of them stays. */
export const dropSaved = Effect.fnUntraced(function* (saved: Saved, tombstones: readonly Line[], all: readonly Line[]) {
  for (const t of tombstones) yield* saved.keys.destroy(keyName(markOf(all.slice(0, t.seq - 1))));
  if ((yield* reading(saved, markOf(all)).pipe(Effect.orElseSucceed(() => null))) === null) yield* saved.store.drop;
});
