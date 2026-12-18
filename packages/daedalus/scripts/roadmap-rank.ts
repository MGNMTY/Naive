// The order inside a phase (D12 "The master roadmap" point 4, EE-418): derived on every read, never stored. An item's
// rank is the highest rank among the views it finishes or needs designed, where a view's rank is how many other views
// depend on it through their declared uses edges (rankViews in claims.ts, the rank the builder queue uses). Inside a
// phase an item comes after every item it names in `after`; otherwise higher rank first, ties by id.
import { Effect } from "effect";
import { checkViewInterfaces } from "../src/checks/check-view-interfaces.ts";
import { rankViews } from "./claims.ts";
import { fsReader, readRoadmap, type Item } from "./roadmap-state.ts";

/** Each item's rank: the highest view rank among its views and designs, 0 when it names none with a rank. Pure. */
export function rankItems(items: readonly Item[], viewRank: ReadonlyMap<string, number>): Map<string, number> {
  const out = new Map<string, number>();
  for (const item of items) {
    const names = [...(item.views ?? []), ...(item.designs ?? [])];
    out.set(item.id, Math.max(0, ...names.map((v) => viewRank.get(v) ?? 0)));
  }
  return out;
}

/** The items in derived order: an item named in another's `after` comes first; then higher rank first, ties by id. Pure. */
export function orderItems<I extends { readonly id: string; readonly after: readonly string[] }>(items: readonly I[], rank: ReadonlyMap<string, number>): I[] {
  const byId = new Map(items.map((i) => [i.id, i] as const));
  const pending = new Map<string, Set<string>>();
  const dependents = new Map<string, string[]>();
  for (const i of items) {
    const deps = new Set(i.after.filter((a) => byId.has(a) && a !== i.id));
    pending.set(i.id, deps);
    for (const a of deps) (dependents.get(a) ?? dependents.set(a, []).get(a)!).push(i.id);
  }
  const byRank = (a: string, b: string): number => (rank.get(b) ?? 0) - (rank.get(a) ?? 0) || a.localeCompare(b);
  const ready = items.filter((i) => pending.get(i.id)!.size === 0).map((i) => i.id).sort(byRank);
  const out: I[] = [];
  const placed = new Set<string>();
  while (ready.length) {
    const id = ready.shift()!;
    placed.add(id);
    out.push(byId.get(id)!);
    let added = false;
    for (const next of dependents.get(id) ?? []) {
      const deps = pending.get(next)!;
      deps.delete(id);
      if (deps.size === 0 && !placed.has(next)) { ready.push(next); added = true; }
    }
    if (added) ready.sort(byRank);
  }
  if (out.length < items.length) {
    for (const id of items.filter((i) => !placed.has(i.id)).map((i) => i.id).sort(byRank)) out.push(byId.get(id)!);
  }
  return out;
}

/** The item ranks of the tree under `root`, from the plan's items and the uses edges in every view's interface.json. */
export const readItemRank = Effect.fn("roadmap-rank.read")(function* (root: string) {
  const r = yield* readRoadmap(fsReader(root));
  if (!r) return new Map<string, number>();
  const { edges } = yield* checkViewInterfaces();
  return rankItems(r.items, rankViews(edges));
});
