// Tests the rule that a computed output names its function, and only a computed output does: each way of breaking it
// has a case that fails, and a whole element has none.
import assert from "node:assert/strict";
import { computedOutputProblems, decodeElement, hole, type Element, type Output } from "./element.ts";
import { computation, many } from "../../records/computation.ts";
import { owed } from "../../records/record-type.ts";
import { Competitor } from "../../records/types/competitor.record.ts";
import { CompetitiveLandscape } from "../../records/types/competitive-landscape.record.ts";
import { elementId } from "../../core/element-id.ts";

const results: [string, boolean][] = [];
const test = (name: string, fn: () => void) => {
  try { fn(); results.push([name, true]); } catch (e) { results.push([name, false]); console.error(name, e); }
};

const landscape = computation({
  id: "competitive-landscape",
  states: "How many competitors the field holds.",
  from: { competitors: many(Competitor) },
  compute: ({ competitors }) => ({ competitors: competitors.length }),
});
const el = (outputs: Element["outputs"]): Element => ({
  id: "1.1.1", level: 3, parent: elementId("1.1"), pcf_id: null, name: hole("x"), definition: hole("x"),
  verb: { generic: hole("x"), content: hole("x") }, object: hole("x"),
  outputs, output_types: hole("x"),
  inputs: hole("x"), controls: hole("x"), mechanism: hole("x"), trigger: hole("x"),
  conditions: hole("x"), purpose: hole("x"), arrows: hole("x"),
});
const computed = (over: Partial<Output>): Output => ({ record: CompetitiveLandscape, type: "computed", place: "inside", by: landscape, ...over });

test("a computed output that names its computation, or an owed computation, has no problem, and so does a stored output that names none", () => {
  assert.deepEqual(computedOutputProblems(el([computed({})])), []);
  assert.deepEqual(computedOutputProblems(el([computed({ by: owed("competitive-landscape", "computation", "its module is not built") })])), []);
  assert.deepEqual(computedOutputProblems(el([{ record: Competitor, type: "stored", place: "inside" }])), []);
  assert.deepEqual(computedOutputProblems(el(hole("not declared"))), []);
});

test("a computed output that names no function fails, in a declared, a verified and a proposed slot alike", () => {
  const bare: Output = { record: CompetitiveLandscape, type: "computed", place: "inside" };
  assert.match(computedOutputProblems(el([bare])).join("\n"), /1\.1\.1: computed-names-function: competitive-landscape is computed and names no computation/);
  assert.equal(computedOutputProblems(el({ _tag: "Verified", value: [bare], method: "person" })).length, 1);
  assert.equal(computedOutputProblems(el({ _tag: "Proposed", value: [bare], source: "a view", p: null, grades: [] })).length, 1);
});

test("a stored or compiled output that names a function fails", () => {
  assert.match(computedOutputProblems(el([{ record: Competitor, type: "stored", place: "inside", by: landscape }])).join("\n"), /1\.1\.1: computed-names-function: competitor is stored and names the computation competitive-landscape/);
  assert.equal(computedOutputProblems(el([{ record: Competitor, type: "compiled", place: "inside", by: landscape }])).length, 1);
});

test("a function owed as anything but a computation fails", () => {
  assert.match(computedOutputProblems(el([computed({ by: owed("strategy-lead", "role", "a name a test uses") })])).join("\n"), /owed as a role, not a computation/);
});

test("a computed output whose record type is kept as written fails; an owed record type passes, since nothing says yet how it is kept", () => {
  assert.match(computedOutputProblems(el([computed({ record: Competitor })])).join("\n"), /1\.1\.1: computed-names-function: competitor is a master record type, which is kept as written, not computed/);
  assert.deepEqual(computedOutputProblems(el([computed({ record: owed("field-size", "record-type", "a name a test uses") })])), []);
});

test("a named computation whose definition is wrong fails with the definition's own problem", () => {
  const constant = computation({ id: "always-seven", states: "Seven.", from: {}, compute: () => 7 });
  assert.match(computedOutputProblems(el([computed({ by: constant })])).join("\n"), /1\.1\.1: computed-names-function: always-seven: reads no source/);
});

test("an output decodes with a computation or an owed name as its function, and a string in that place does not decode", () => {
  const raw = (by: unknown) => ({ ...el([]), outputs: [{ record: CompetitiveLandscape, type: "computed", place: "inside", by }] });
  assert.doesNotThrow(() => decodeElement(raw(landscape)));
  assert.doesNotThrow(() => decodeElement(raw(owed("competitive-landscape", "computation", "its module is not built"))));
  assert.throws(() => decodeElement(raw("competitive-landscape")));
});

for (const [name, ok] of results) console.log(`${ok ? "ok" : "FAIL"} ${name}`);
const failed = results.filter(([, ok]) => !ok).length;
console.log(`${results.length - failed} pass, ${failed} fail`);
if (failed > 0) process.exit(1);
