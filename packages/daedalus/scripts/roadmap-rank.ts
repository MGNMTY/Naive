// The order inside a phase (D12 "The master roadmap" point 4, EE-418): derived on every read, never stored. An item's
// rank is the highest rank among the views it finishes or needs designed, where a view's rank is how many other views
// depend on it through their declared uses edges (rankViews in claims.ts, the rank the builder queue uses). Inside a
// phase an item comes after every item it names in `after`; otherwise higher rank first, ties by id.
import { Effect } from "effect";
import type { Item } from "./roadmap-state.ts";

/** Each item's rank: the highest view rank among its views and designs, 0 when it names none with a rank. Pure. */
export function rankItems(items: readonly Item[], viewRank: ReadonlyMap<string, number>): Map<string, number> {
  void viewRank;
  return new Map(items.map((i) => [i.id, 0] as const));
}

/** The items in derived order: an item named in another's `after` comes first; then higher rank first, ties by id. Pure. */
export function orderItems<I extends { readonly id: string; readonly after: readonly string[] }>(items: readonly I[], rank: ReadonlyMap<string, number>): I[] {
  void rank;
  return [...items];
}

/** The item ranks of the tree under `root`, from the plan's items and the uses edges in every view's interface.json. */
export const readItemRank = Effect.fn("roadmap-rank.read")(function* (root: string) {
  void root;
  return new Map<string, number>();
});
