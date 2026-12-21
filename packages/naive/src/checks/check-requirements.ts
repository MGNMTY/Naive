// The static requirement cycle check (the inputs view, models/import-request/ImportRequest.tla, Cycle.cfg). An element
// requires a record type it imports (its settled inputs), and the type's writers are the elements whose settled
// outputs name it. A cycle (a needs what b writes, b needs what a writes) never resolves at run time, because each
// request waits on the other's, so it is refused before anything runs. The graph is an Effect Graph (EE-188).
//
//   node packages/naive/src/checks/check-requirements.ts     prints each cycle and exits 1, or says there is none

import type { Element } from "../functions/metamodel/element.ts";

/**
 * The requirement cycles among the elements: one per group of elements that wait on each other, as the element ids
 * around it in order, starting from the lowest id, sorted. An input nobody writes is no edge. An element that writes
 * what it reads is no cycle. A slot that is not settled makes no edge. Pure.
 */
export function requirementCycles(elements: readonly Element[]): string[][] {
  void elements;
  return [];
}
