// The model's last fold, kept between acts and between starts, so an act costs what landed since and not the whole
// history. It is a cache and never a fact: the timeline alone says how the model stands. Gone, cut short, edited or out
// of date, it is not read, the lines are folded from the first, and every answer is the same, only slower.
// What it holds of a person is sealed under their key, as a line's part is, so erasing them takes it out of every copy.

import { isDeepStrictEqual } from "node:util";
import { Effect, Ref } from "effect";
import type { NodeId } from "../machine/machine.ts";
import type { FilesShape } from "../ports/fs.ts";
import type { Keyring } from "../ports/keyring.ts";
import { openText, signText, type Signs } from "../ports/timeline-proofs.ts";
import { StoreFailed, type Line } from "../ports/timeline.ts";
import { isPrefix, sealPart, unsealPart, type Folded, type Folding } from "../reads/index.ts";

/**
 * Where a host keeps the text. A reader whose lines stop before the door's has its own: with the door's every answer is
 * still right, and each of the two makes the other fold from the first line again.
 */
export interface SavedStore {
  readonly read: Effect.Effect<string | null, StoreFailed>;
  readonly write: (text: string) => Effect.Effect<void, StoreFailed>;
}
export interface Saved { readonly store: SavedStore; /** The host's key, which signs the text. */ readonly signs: Signs; /** How many lines land between two texts. */ readonly every: number; readonly held: Ref.Ref<Held> }
/** `written` is the last line of the text in the store. Null before this process has looked. */
interface Held { readonly folded: Folded | null; readonly written: number | null }

/** A start folds at most about this many lines. */
export const SAVE_EVERY = 1_000;

export const savedIn = (store: SavedStore, signs: Signs, every: number = SAVE_EVERY): Saved => ({ store, signs, every, held: Ref.makeUnsafe<Held>({ folded: null, written: null }) });
/** One file. A text is written under another name and then renamed, so a reader sees a whole one. */
export const savedFile = (fs: FilesShape, path: string): SavedStore => {
  const failed = (cause: unknown) => new StoreFailed({ op: "saved state", cause });
  return {
    read: fs.readText(path).pipe(Effect.catchTag("NotFound", () => Effect.succeed(null)), Effect.mapError(failed)),
    write: (text) => fs.writeText(`${path}.new`, text).pipe(Effect.andThen(fs.rename(`${path}.new`, path)), Effect.mapError(failed)),
  };
};

/** Moved up when what a fold holds changes. */
const FORMAT = "saved state 2";
/** Written for a node that is to be folded again, with nothing of what it said. */
const again = (n: Folding): Folding => ({ ...n, state: null, fired: [], machine: "not kept" });
/** A node as the text has it: in the open when it is about nobody, and otherwise under the one key that opens it. */
type Written = Folding | { readonly of: string; readonly sealed: string };
/** A node whose state does not come back from text as it was, or that holds the words of two people, is written as one to fold again. */
const asText = Effect.fnUntraced(function* ({ nodes, ...rest }: Folded, signs: Signs, keys: Keyring) {
  const kept = JSON.parse(JSON.stringify([...nodes.values()])) as Folding[], out: [NodeId, Written][] = [];
  for (const [i, [id, n]] of [...nodes].entries()) {
    const [of, another] = n.holds;
    if (another !== undefined || !isDeepStrictEqual(kept[i], n)) { out.push([id, again(n)]); continue; }
    const key = of === undefined ? null : yield* keys.keyOf(of);
    out.push([id, of === undefined ? n : key ? { of, sealed: sealPart({ salt: "", text: JSON.stringify(n) }, key) } : again(n)]);
  }
  return signText(signs, FORMAT, JSON.stringify({ ...rest, nodes: out }));
});
/** Null for anything but a whole text this host signed. Its signature is what says so, so nothing in it is checked again. A node about somebody erased is folded again. */
const fromText = Effect.fnUntraced(function* (text: string | null, signs: Signs, keys: Keyring) {
  const { body, ours } = openText(signs, FORMAT, text ?? "");
  if (!ours) return null;
  const { nodes, ...rest } = JSON.parse(body) as Omit<Folded, "nodes"> & { nodes: [NodeId, Written][] }, out = new Map<NodeId, Folding>();
  for (const [id, n] of nodes) {
    if (!("sealed" in n)) { out.set(id, n); continue; }
    const key = yield* keys.keyOf(n.of);
    out.set(id, key ? JSON.parse(unsealPart(n.sealed, key).text) as Folding : NOT_KEPT);
  }
  return { ...rest, nodes: out } satisfies Folded;
});
const NOT_KEPT: Folding = { state: null, whose: null, holds: [], wordless: false, broken: false, machine: "not kept", owed: null, count: 0, last: [0, 0], fired: [] };

/** What was folded last, or null. A store that fails to give its text is one that has none. */
export const heldBy = Effect.fnUntraced(function* (saved: Saved, keys: Keyring) {
  const had = yield* Ref.get(saved.held);
  if (had.written !== null) return had.folded;
  const folded = yield* fromText(yield* saved.store.read.pipe(Effect.orElseSucceed(() => null)), saved.signs, keys);
  yield* Ref.update(saved.held, (now) => (now.written === null ? { folded, written: folded?.through ?? 0 } : now));
  return folded;
});
/** Keeps a fold of these lines for the next read, unless another of the same lines and a later time is kept already. */
export const hold = (saved: Saved, folded: Folded, lines: readonly Line[]) => Ref.update(saved.held, (now) =>
  (now.folded && now.folded.clock > folded.clock && isPrefix(now.folded, lines) ? now : { folded, written: Math.min(now.written ?? 0, folded.through) }));
/** Writes the text once enough lines have landed since the last. The act it follows has landed, so a store that fails fails nothing: the next act tries again. */
export const writeWhenDue = Effect.fnUntraced(function* (saved: Saved, keys: Keyring) {
  const { folded, written } = yield* Ref.get(saved.held);
  if (!folded || folded.through - (written ?? 0) < saved.every) return;
  yield* asText(folded, saved.signs, keys).pipe(Effect.flatMap(saved.store.write), Effect.andThen(Ref.update(saved.held, (now) => ({ ...now, written: folded.through }))), Effect.ignore);
});
/** Lets go of what is kept, so the next act folds from the first line and the text is written anew. */
export const forget = (saved: Saved) => Ref.update(saved.held, (now): Held => ({ ...now, folded: null, written: 0 }));
