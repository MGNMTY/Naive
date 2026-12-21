// Tests the computation handle: the function is typed against the record types it reads and runs on their values,
// its sources are listed in the order written, and a definition that reads nothing or says nothing is a problem.
import assert from "node:assert/strict";
import { computation, definitionProblems, isComputation, isComputationRef, many, sourcesOf } from "./computation.ts";
import { owed } from "./record-type.ts";
import { Competitor } from "./types/competitor.record.ts";
import { MoneySummary } from "./types/money-summary.record.ts";

const results: [string, boolean][] = [];
const test = (name: string, fn: () => void) => {
  try { fn(); results.push([name, true]); } catch (e) { results.push([name, false]); console.error(name, e); }
};

const competitorCount = computation({
  id: "competitor-count",
  states: "How many competitors the business has recorded.",
  from: { competitors: many(Competitor) },
  compute: ({ competitors }) => competitors.length,
});
const crowded = computation({
  id: "crowded-field",
  states: "Whether the business has recorded more than three competitors.",
  from: { count: competitorCount, money: MoneySummary },
  compute: ({ count }) => count > 3,
});

test("a computation runs its function on the values of its sources, and one computation reads another's value", () => {
  const one = {} as Parameters<typeof competitorCount.compute>[0]["competitors"][number];
  assert.equal(competitorCount.compute({ competitors: [one, one] }), 2);
  assert.equal(crowded.compute({ count: 4, money: {} as Parameters<typeof crowded.compute>[0]["money"] }), true);
  assert.equal(crowded.compute({ count: 3, money: {} as Parameters<typeof crowded.compute>[0]["money"] }), false);
});

test("a computation's sources are listed in the order written, each by the name the function knows it by, the thing read, and whether every record is read", () => {
  assert.deepEqual(sourcesOf(competitorCount).map((s) => [s.name, s.of.id, s.many]), [["competitors", "competitor", true]]);
  assert.deepEqual(sourcesOf(crowded).map((s) => [s.name, s.of.id, s.many]), [["count", "competitor-count", false], ["money", "money-summary", false]]);
});

test("a computation that reads no source, or does not state its value, has a problem naming it; a whole one has none", () => {
  assert.deepEqual(definitionProblems(competitorCount), []);
  const constant = computation({ id: "always-seven", states: "Seven.", from: {}, compute: () => 7 });
  assert.match(definitionProblems(constant).join("\n"), /always-seven: reads no source/);
  const silent = computation({ id: "unnamed", states: " ", from: { competitors: many(Competitor) }, compute: () => 0 });
  assert.match(definitionProblems(silent).join("\n"), /unnamed: does not state what its value is/);
});

test("a computation and an owed name are what an element may name as a function; a record type, a string and a bare function are not", () => {
  assert.equal(isComputation(competitorCount), true);
  assert.equal(isComputationRef(competitorCount), true);
  assert.equal(isComputationRef(owed("stakeholder-list", "computation", "its module is not built")), true);
  assert.equal(isComputation(Competitor), false);
  assert.equal(isComputationRef("competitor-count"), false);
  assert.equal(isComputationRef(() => 1), false);
});

for (const [name, ok] of results) console.log(`${ok ? "ok" : "FAIL"} ${name}`);
const failed = results.filter(([, ok]) => !ok).length;
console.log(`${results.length - failed} pass, ${failed} fail`);
if (failed > 0) process.exit(1);
