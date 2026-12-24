// The model's last fold, kept between acts and between starts, so an act costs what landed since and not the whole
// history. It is a cache and never a fact: the timeline alone says how the model stands. Gone, cut short, edited or out
// of date, it is not read, the lines are folded from the first, and every answer is the same, only slower.

import { isDeepStrictEqual } from "node:util";
import { Effect, Ref } from "effect";
import type { NodeId } from "../machine/machine.ts";
import type { FilesShape } from "../ports/fs.ts";
import { openText, signText, type Signs } from "../ports/timeline-proofs.ts";
import type { SqlStorage } from "../ports/timeline-sql.ts";
import { StoreFailed, type Line } from "../ports/timeline.ts";
import { isPrefix, type Folded, type Folding } from "../reads/index.ts";

/**
 * Where a host keeps the text, sealed as it seals a payload, because it holds what the nodes say. A reader whose lines
 * stop before the door's has its own: with the door's every answer is still right, and each of the two makes the other
 * fold from the first line again.
 */
export interface SavedStore {
  /**
   * The keys destroyed so far, in any form that differs once another is. Under another mark nothing a node says is read, so an
   * erased person is gone from the next answer. Erasing also removes the text. A release needs no mark: each node is kept
   * under its kind's table, so only the kinds a release changes are folded again.
   */
  readonly mark: Effect.Effect<string, StoreFailed>;
  readonly read: Effect.Effect<string | null, StoreFailed>;
  readonly write: (text: string) => Effect.Effect<void, StoreFailed>;
}
export interface Saved { readonly store: SavedStore; /** The host's key, which signs the text. */ readonly signs: Signs; /** How many lines land between two texts. */ readonly every: number; readonly held: Ref.Ref<Held> }
/** `written` is the last line of the text in the store. Null before this process has looked. */
interface Held { readonly mark: string; readonly folded: Folded | null; readonly written: number | null }

/** A start folds at most about this many lines. */
export const SAVE_EVERY = 1_000;

export const savedIn = (store: SavedStore, signs: Signs, every: number = SAVE_EVERY): Saved => ({ store, signs, every, held: Ref.makeUnsafe<Held>({ mark: "", folded: null, written: null }) });
/** One file. A text is written under another name and then renamed, so a reader sees a whole one. */
export const savedFile = (fs: FilesShape, path: string, mark: SavedStore["mark"]): SavedStore => {
  const failed = (cause: unknown) => new StoreFailed({ op: "saved state", cause });
  return {
    mark,
    read: fs.readText(path).pipe(Effect.catchTag("NotFound", () => Effect.succeed(null)), Effect.mapError(failed)),
    write: (text) => fs.writeText(`${path}.new`, text).pipe(Effect.andThen(fs.rename(`${path}.new`, path)), Effect.mapError(failed)),
  };
};

/** A row holds at most 2 MB in a Durable Object, and a character takes at most three bytes there. */
const PART = 500_000;
/** Rows in a Durable Object's database, written in one transaction, so a reader sees a whole text. */
export const savedRows = (storage: SqlStorage, mark: SavedStore["mark"]): SavedStore => {
  const attempt = <A>(body: () => A) => Effect.try({ try: () => storage.transactionSync(() => { storage.sql.exec("CREATE TABLE IF NOT EXISTS saved (part INTEGER PRIMARY KEY, body TEXT NOT NULL)"); return body(); }), catch: (cause) => new StoreFailed({ op: "saved state", cause }) });
  return {
    mark,
    read: attempt(() => { const rows = storage.sql.exec("SELECT body FROM saved ORDER BY part").toArray(); return rows.length ? rows.map((r) => r["body"] as string).join("") : null; }),
    write: (text) => attempt(() => {
      storage.sql.exec("DELETE FROM saved");
      for (let at = 0, part = 0; at < text.length || part === 0; part++) {
        // The two halves of one character are never put in two rows, because each half alone is stored as another character.
        const cut = at + PART, end = cut < text.length && /[\uD800-\uDBFF]/.test(text[cut - 1]!) ? cut - 1 : cut;
        storage.sql.exec("INSERT INTO saved (part, body) VALUES (?, ?)", part, text.slice(at, end));
        at = end;
      }
    }),
  };
};

/** Moved up when what a fold holds changes. */
const FORMAT = "saved state 1";
/** A node whose state does not come back from text as it was is written as one to fold again. */
const asText = ({ nodes, ...rest }: Folded, mark: string, signs: Signs): string => {
  const kept = JSON.parse(JSON.stringify([...nodes])) as [NodeId, Folding][];
  let i = 0;
  for (const [, n] of nodes) { if (!isDeepStrictEqual(kept[i]![1], n)) kept[i]![1] = { ...kept[i]![1], machine: "not kept" }; i++; }
  return signText(signs, FORMAT, JSON.stringify({ mark, ...rest, nodes: kept }));
};
/** The same fold with nothing any node says, for another mark: each node is folded again from its first line, and the tree, which holds only the hashes of the lines, stands. */
const unsaid = (f: Folded | null): Folded | null => f && { ...f, nodes: new Map([...f.nodes].map(([id, n]) => [id, { ...n, state: null, machine: "not kept", fired: [] }])) };
/** Null for anything but a whole text this host signed. Under another mark it gives nothing a node says. Its signature is what says so, so nothing in it is checked again. */
const fromText = (text: string | null, mark: string, signs: Signs): Folded | null => {
  const { body, ours } = openText(signs, FORMAT, text ?? "");
  if (!ours) return null;
  const { mark: under, nodes, ...rest } = JSON.parse(body) as Omit<Folded, "nodes"> & { mark: string; nodes: [NodeId, Folding][] };
  const folded = { ...rest, nodes: new Map(nodes) };
  return under === mark ? folded : unsaid(folded);
};

/** What was folded last under the mark as it is now, or null. A store that fails to give its text is one that has none. */
export const heldBy = Effect.fnUntraced(function* (saved: Saved) {
  const mark = yield* saved.store.mark, had = yield* Ref.get(saved.held);
  if (had.written !== null) return { mark, folded: had.mark === mark ? had.folded : unsaid(had.folded) };
  const folded = fromText(yield* saved.store.read.pipe(Effect.orElseSucceed(() => null)), mark, saved.signs);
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
  yield* saved.store.write(asText(folded, mark, saved.signs)).pipe(Effect.andThen(Ref.update(saved.held, (now) => ({ ...now, written: folded.through }))), Effect.ignore);
});
/** Lets go of what is kept, so the next act folds from the first line and the text is written anew. */
export const forget = (saved: Saved) => Ref.update(saved.held, (now): Held => ({ ...now, folded: null, written: 0 }));
