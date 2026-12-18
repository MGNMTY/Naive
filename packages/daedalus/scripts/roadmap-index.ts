// The master roadmap index (D12 "The master roadmap" point 7, EE-418): docs/master/roadmap/README.md, generated, never
// edited (its header says "Do not edit"). Per product in the plan's order (a "## <product title>" section), its phases
// with their reads and exit rows, the items in the order derive gives with their states; then, last, "## Waits on a
// person": items waiting on or accepting from a person with no answer, and every owed read in plan.json with no
// answer. Linked from the master design's README; test.ts runs `--check`.
//
//   node packages/daedalus/scripts/roadmap-index.ts [--check]
import type { PhaseState, Roadmap } from "./roadmap-state.ts";

export const INDEX = "docs/master/roadmap/README.md";

/** The index's text for a plan and its derived phases. Pure. */
export function roadmapIndex(r: Roadmap, phases: readonly PhaseState[]): string {
  void r; void phases;
  return "";
}
