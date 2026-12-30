// The static requirement cycle check (the inputs view, models/import-request/ImportRequest.tla, Cycle.cfg). An element
// requires a record type it imports (its settled inputs), and the type's writers are the elements whose settled
// outputs name it. A cycle (a needs what b writes, b needs what a writes) never resolves at run time, because each
// request waits on the other's, so it is refused before anything runs. The graph is an Effect Graph (EE-188).
//
//   node packages/naive/src/checks/check-requirements.ts     prints each cycle and exits 1, or says there is none

import { Console, Effect, Graph } from "effect";
import { Refused } from "../core/effect/errors.ts";
import { runMain } from "../core/effect/run.ts";
import { settled, type Element } from "../functions/metamodel/element.ts";
import { pcfElements } from "../functions/metamodel/pcf-elements.ts";
import { handOver } from "../../../effect-base/src/run.ts";

const byString = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

/**
 * The requirement cycles among the elements: one per group of elements that wait on each other, as the element ids
 * around it in order, starting from the lowest id, sorted. An input nobody writes is no edge. An element that writes
 * what it reads is no cycle. A slot that is not settled makes no edge. Pure.
 */
export function requirementCycles(elements: readonly Element[]): string[][] {
  const writers = new Map<string, string[]>();
  for (const e of elements) for (const o of settled(e.outputs) ?? []) writers.set(o.record.id, [...(writers.get(o.record.id) ?? []), e.id]);
  // An edge runs from the element that writes a record type to each other element that reads it.
  const feeds = new Map<string, Set<string>>(elements.map((e) => [e.id, new Set<string>()]));
  for (const e of elements) for (const i of settled(e.inputs) ?? []) for (const w of writers.get(i.record.id) ?? []) if (w !== e.id) feeds.get(w)!.add(e.id);
  return cyclesOf(elements.map((e) => e.id), feeds);
}

/**
 * The cycles of a directed graph over ids, given each id's edges: none when the Effect `Graph` is acyclic, else one per
 * strongly connected group of two or more, as the ids around it in order, starting from the lowest id, taking the
 * lowest id first, sorted. The trigger cycle and union loop checks of the programs use it too. Pure.
 */
export function cyclesOf(ids: readonly string[], edges: ReadonlyMap<string, ReadonlySet<string>>): string[][] {
  const needs = new Map([...edges].map(([id, to]) => [id, [...to].sort(byString)]));
  const index = new Map<string, Graph.NodeIndex>();
  const graph = Graph.directed<string, null>((m) => {
    for (const id of ids) if (!index.has(id)) index.set(id, Graph.addNode(m, id));
    for (const [from, tos] of needs) for (const to of tos) Graph.addEdge(m, index.get(from)!, index.get(to)!, null);
  });
  if (Graph.isAcyclic(graph)) return [];
  const idAt = new Map([...index].map(([id, i]) => [i, id]));
  const out: string[][] = [];
  for (const component of Graph.stronglyConnectedComponents(graph)) {
    if (component.length < 2) continue;
    const members = new Set(component.map((i) => idAt.get(i)!));
    const start = [...members].sort(byString)[0]!;
    // The shortest way round from the lowest id back to itself, inside the group, taking the lowest id first.
    const from = new Map<string, string>();
    const queue = [start];
    let last: string | null = null;
    while (queue.length > 0 && last === null) {
      const at = queue.shift()!;
      for (const next of needs.get(at) ?? []) {
        if (!members.has(next)) continue;
        if (next === start) { last = at; break; }
        if (!from.has(next)) { from.set(next, at); queue.push(next); }
      }
    }
    const cycle: string[] = [];
    for (let at: string | undefined = last ?? undefined; at !== undefined && at !== start; at = from.get(at)) cycle.unshift(at);
    out.push([start, ...cycle]);
  }
  return out.sort((a, b) => byString(a.join(" "), b.join(" ")));
}

const check = Effect.fn("check-requirements")(function* () {
  const cycles = requirementCycles(pcfElements);
  if (handOver(cycles.map((c) => `${[...c, c[0]].join(" feeds ")}: each waits on a record the next one writes`), `${pcfElements.length} elements`)) return;
  for (const c of cycles) yield* Console.log(`FAIL  ${[...c, c[0]].join(" feeds ")}: each waits on a record the next one writes`);
  if (cycles.length > 0) return yield* new Refused({ rule: "requirement-cycle", message: `${cycles.length} requirement cycles` });
  yield* Console.log(`pass  ${pcfElements.length} elements: no element waits on a record that waits on its own output`);
});

if (import.meta.url === `file://${process.argv[1]}`) {
  await runMain(check());
}
