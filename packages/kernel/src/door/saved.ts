// The model's last fold, kept between acts and between starts, so an act costs what landed since and not the whole
// history. It is a cache and never a fact: the timeline alone says how the model stands. Gone, cut short, edited or out
// of date, it is not read, the lines are folded from the first, and every answer is the same, only slower.

import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { Effect, Ref } from "effect";
import type { NodeId } from "../machine/machine.ts";
import type { FilesShape } from "../ports/fs.ts";
import { StoreFailed, type Line } from "../ports/timeline.ts";
import { isPrefix, type Folded, type Folding } from "../reads/index.ts";

/** Where a host keeps the text, sealed as it seals a payload, because it holds what the nodes say. */
export interface SavedStore {
  /**
   * All that a fold rests on beside the lines and the kinds' tables: the release that runs, and the keys destroyed so
   * far. Under another mark nothing kept is read, so an erased person is gone from the next answer. Erasing also removes
   * the text.
   */
  readonly mark: Effect.Effect<string, StoreFailed>;
  readonly read: Effect.Effect<string | null, StoreFailed>;
  readonly write: (text: string) => Effect.Effect<void, StoreFailed>;
}
export interface Saved { readonly store: SavedStore; /** How many lines land between two texts. */ readonly every: number; readonly held: Ref.Ref<Held> }
/** `written` is the last line of the text in the store. Null before this process has looked. */
interface Held { readonly mark: string; readonly folded: Folded | null; readonly written: number | null }

/** A start folds at most about this many lines. */
export const SAVE_EVERY = 1_000;

export const savedIn = (store: SavedStore, every: number = SAVE_EVERY): Saved => ({ store, every, held: Ref.makeUnsafe<Held>({ mark: "", folded: null, written: null }) });
/** One file. A text is written under another name and then renamed, so a reader sees a whole one. */
export const savedFile = (fs: FilesShape, path: string, mark: SavedStore["mark"]): SavedStore => {
  const failed = (cause: unknown) => new StoreFailed({ op: "saved state", cause });
  return {
    mark,
    read: fs.readText(path).pipe(Effect.catchTag("NotFound", () => Effect.succeed(null)), Effect.mapError(failed)),
    write: (text) => fs.writeText(`${path}.new`, text).pipe(Effect.andThen(fs.rename(`${path}.new`, path)), Effect.mapError(failed)),
  };
};

const FORMAT = "kernel/saved/v1";
const shaOf = (text: string): string => createHash("sha256").update(text).digest("hex");
/** A node whose state does not come back from text as it was is written as one to fold again. */
const asText = ({ nodes, ...rest }: Folded, mark: string): string => {
  const kept = JSON.parse(JSON.stringify([...nodes])) as [NodeId, Folding][];
  let i = 0;
  for (const [, n] of nodes) { if (!isDeepStrictEqual(kept[i]![1], n)) kept[i]![1] = { ...kept[i]![1], machine: "not kept" }; i++; }
  const body = JSON.stringify({ format: FORMAT, mark, ...rest, nodes: kept });
  return `${shaOf(body)}\n${body}`;
};
/** Null for anything but a whole text this code wrote under this mark. The hash is what says so, so nothing in it is checked again. */
const fromText = (text: string | null, mark: string): Folded | null => {
  if (text === null || text[64] !== "\n") return null;
  const body = text.slice(65);
  if (shaOf(body) !== text.slice(0, 64)) return null;
  const { format, mark: under, nodes, ...rest } = JSON.parse(body) as Omit<Folded, "nodes"> & { format: string; mark: string; nodes: [NodeId, Folding][] };
  return format === FORMAT && under === mark ? { ...rest, nodes: new Map(nodes) } : null;
};

/** What was folded last under the mark as it is now, or null. A store that fails to give its text is one that has none. */
export const heldBy = Effect.fnUntraced(function* (saved: Saved) {
  const mark = yield* saved.store.mark, had = yield* Ref.get(saved.held);
  if (had.written !== null) return { mark, folded: had.mark === mark ? had.folded : null };
  const folded = fromText(yield* saved.store.read.pipe(Effect.orElseSucceed(() => null)), mark);
  yield* Ref.update(saved.held, (now) => (now.written === null ? { mark, folded, written: folded?.through ?? 0 } : now));
  return { mark, folded };
});
/** Keeps a fold of these lines for the next read, unless another of the same lines and a later time is kept already. */
export const hold = (saved: Saved, mark: string, folded: Folded, lines: readonly Line[]) => Ref.update(saved.held, (now) =>
  (now.mark === mark && now.folded && now.folded.clock > folded.clock && isPrefix(now.folded, lines) ? now : { mark, folded, written: Math.min(now.written ?? 0, folded.through) }));
/** Writes the text once enough lines have landed since the last. The act it follows has landed, so a store that fails fails nothing: the next act tries again. */
export const writeWhenDue = Effect.fnUntraced(function* (saved: Saved) {
  const { mark, folded, written } = yield* Ref.get(saved.held);
  if (!folded || folded.through - (written ?? 0) < saved.every) return;
  yield* saved.store.write(asText(folded, mark)).pipe(Effect.andThen(Ref.update(saved.held, (now) => ({ ...now, written: folded.through }))), Effect.ignore);
});
