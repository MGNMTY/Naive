// The static requirement cycle check (B8 bullet 7, models/import-request/ImportRequest.tla, Cycle.cfg). An element
// requires a record type it imports (its settled inputs), and the type's writers are the elements whose settled
// outputs name it. A cycle (a needs what b writes, b needs what a writes) never resolves at run time, because each
// request waits on the other's, so it is refused before anything runs. The graph is an Effect Graph (EE-188).
//
// Not built: this is the skeleton of build spec b8-import-request. `requirementCycles` is the builder's, and so are
// the entry point (print each cycle, exit 1) and its line in test.ts and the checks README.

import type { Element } from "../functions/metamodel/element.ts";

/**
 * Every requirement cycle among the elements, each as the element ids around it in order, starting from the lowest id,
 * sorted. An input nobody writes is no edge (a request for it escalates into a need, B5). An element that writes what
 * it reads is no cycle. Pure.
 */
export function requirementCycles(elements: readonly Element[]): string[][] {
  void elements;
  return [];
}
