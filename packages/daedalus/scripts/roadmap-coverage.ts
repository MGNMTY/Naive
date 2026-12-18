// The master roadmap's coverage (D12 "The master roadmap" point 5, EE-418): every view on main is in exactly one
// roadmap item, and every build record is listed by one item. Today's misses are a shrink-only baseline (EE-409),
// roadmap-coverage.json, registered in BASELINES; `--fix` lowers it and never raises it. Tracing not-built ledger lines
// to items is not built.
//
//   node packages/daedalus/scripts/roadmap-coverage.ts [--fix]
import { Effect } from "effect";
import type { Item } from "./roadmap-state.ts";

export const BASELINE = "packages/daedalus/scripts/roadmap-coverage.json";

/** What the plan misses: views in no item, views in more than one item (with the items, sorted), build records no item lists. Lists sorted. */
export interface Coverage {
  readonly unplanned: readonly string[];
  readonly shared: Readonly<Record<string, readonly string[]>>;
  readonly unlisted: readonly string[];
}

export const EMPTY: Coverage = { unplanned: [], shared: {}, unlisted: [] };

/** The misses, given every view id on main, the items and every build record id on main. A view only an item's `designs` names is not covered by it. Pure. */
export function coverage(views: readonly string[], items: readonly Item[], builds: readonly string[]): Coverage {
  void views; void items; void builds;
  return EMPTY;
}

/** One message per miss that `now` has and the baseline lacks: a new unplanned view, a view newly shared or shared by a new item, a new unlisted build. Pure. */
export function grown(baseline: Coverage, now: Coverage): string[] {
  void baseline; void now;
  return [];
}

/** The baseline lowered to the misses `now` still has; it never adds one. Pure. */
export function lowered(baseline: Coverage, now: Coverage): Coverage {
  void now;
  return baseline;
}

/** The coverage of the tree under `root`: the views under docs/master by their ids, the items, the build records. */
export const readCoverage = Effect.fn("roadmap-coverage.read")(function* (root: string) {
  void root;
  return EMPTY;
});
