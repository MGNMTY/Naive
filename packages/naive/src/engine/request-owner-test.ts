// Whom a missing record asks (EE-484, docs/master/B15-programs/what-an-action-sets-off.md part 2; model RequestOwner.tla):
// the owner's program and no other. The owner is the lowest common ancestor of the writers (T8), so one writer answers,
// several writers leave the request waiting at an element with no program, and no writer makes it a need.
import { test } from "node:test";
import assert from "node:assert/strict";
import { causeEdges, setsOff, type ProgramRecords } from "./action-effects.ts";
import { buildGraph, type GraphInput } from "./element-graph.ts";

const program = (reads: readonly string[], writes: readonly string[], listens: readonly string[] = []): ProgramRecords => ({ reads: new Set(reads), writes: new Set(writes), listens: new Set(listens) });
const edges = (facts: Readonly<Record<string, ProgramRecords>>): string[] => causeEdges(new Map(Object.entries(facts))).map((e) => `${e.from} ${e.cause} ${e.to} ${e.record}`);

test("ro-one: one program writes the record type, so it is asked", () => {
  assert.deepEqual(edges({ a: program(["budget"], []), b: program([], ["budget"]) }), ["a request b budget", "b stale a budget"]);
});
test("ro-design: several programs write it, so the request waits at their owner and none of them is asked, while a write by any of them still makes the reader stale", () => {
  assert.deepEqual(edges({ a: program(["budget"], []), b: program([], ["budget"]), c: program([], ["budget"]) }), ["b stale a budget", "c stale a budget"]);
});
test("ro-unowned: no program writes it, so the request becomes a need and nobody is asked", () => {
  assert.deepEqual(edges({ a: program(["budget"], []), b: program([], ["goal"]) }), []);
});
test("a reader that also writes the record type is one of its writers: alone it asks nobody, and beside one other writer the request waits", () => {
  assert.deepEqual(edges({ a: program(["swot"], ["swot"]) }), []);
  assert.deepEqual(edges({ a: program(["swot"], ["swot"]), b: program([], ["swot"]) }), ["b stale a swot"]);
});
test("each record type a program misses finds its own owner", () => {
  assert.deepEqual(edges({ a: program(["budget", "goal"], []), b: program([], ["budget", "goal"]), c: program([], ["goal"]) }).filter((e) => e.includes("request")), ["a request b budget"]);
});
test("the query follows the same rule: over an empty store it starts the one writer and no writer of a type several programs write", () => {
  const step = (writes: readonly string[]): GraphInput["workflows"][number]["steps"][number] => ({ id: "w", do: "w", engine: "code", writes: [...writes] });
  const flow = (id: string, reads: readonly string[], writes: readonly string[]): GraphInput["workflows"][number] => ({ id, function: "f", title: id, trigger: { kind: "request" }, reads: [...reads], steps: [step(writes)] });
  const graph = buildGraph({
    elements: [{ id: "1.0", name: "Plan", level: 1, parent: null }],
    functions: [{ id: "f", category: "1.0" }],
    workflows: [flow("plan", ["bets", "budgets"], ["goals/[id]"]), flow("bet", [], ["bets/[id]"]), flow("budget", [], ["budgets/[id]"]), flow("spend", [], ["budgets/[id]"])],
    records: { "bets": ["bet"], "bets/[id]": ["bet"], "budgets": ["budget"], "budgets/[id]": ["budget"], "goals/[id]": ["goal"] },
  });
  const answer = setsOff({ graph, documents: [], person: new Set(), existing: new Set(), ran: new Set() }, { kind: "start", program: "f/plan" });
  assert.deepEqual(answer.started.map((s) => `${s.program} ${s.cause}`), ["f/plan action", "f/bet request"]);
});
