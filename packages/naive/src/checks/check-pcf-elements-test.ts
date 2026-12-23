// Tests check-elements' rules on copies: today's elements pass, and each broken copy fails naming its rule.
import { runSync } from "../core/effect/run.ts";
import { nodeFs, VentureFs } from "../core/effect/fs.ts";
import { elementModules } from "./element-modules.ts";
import { Effect } from "effect";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { pcfElements } from "../functions/metamodel/pcf-elements.ts";
import { hole, type Element } from "../functions/metamodel/element.ts";
import { commentProblems, elementProblems, holeCounts, unverifiedCounts, type Baseline } from "./check-pcf-elements.ts";
import { owed } from "../records/record-type.ts";
const ref = (id: string) => owed(id, "record-type", "a name a test uses");

const root = new URL("../../../..", import.meta.url).pathname;
const pcf = JSON.parse(readFileSync(`${root}packages/naive/src/functions/pcf.json`, "utf8")).elements;
const defs = JSON.parse(readFileSync(`${root}packages/naive/src/functions/pcf-definitions/definitions.json`, "utf8")).definitions;
const baseline: Baseline = { says: "", holes: holeCounts(pcfElements), unverified: unverifiedCounts(pcfElements) };
const results: [string, boolean][] = [];
const test = (name: string, fn: () => void) => { try { fn(); results.push([name, true]); } catch (e) { results.push([name, false]); console.error(name, e); } };
const swap = (id: string, f: (_e: Element) => Element) => pcfElements.map((e) => e.id === id ? f(e) : e);
const fails = (els: readonly unknown[], pattern: RegExp, b = baseline) => {
  const p = elementProblems(els, pcf, defs, b);
  assert.ok(p.some((x) => pattern.test(x)), `expected ${pattern}, got ${p.slice(0, 3).join(" | ")}`);
};

test("today's elements pass", () => assert.deepEqual(elementProblems(pcfElements, pcf, defs, baseline), []));
test("a missing element fails", () => fails(pcfElements.filter((e) => e.id !== "1.1.1.1"), /1\.1\.1\.1: no element module/));
test("an element exported twice fails", () => fails([...pcfElements, pcfElements[5]], /exported twice/));
test("another pcf_id than APQC's fails", () => fails(swap("1.1.1", (e) => ({ ...e, pcf_id: 1 })), /1\.1\.1: pcf_id is 1/));
const sources = runSync(elementModules(`${root}packages/naive/src/functions`).pipe(Effect.provideService(VentureFs, nodeFs))).filter((m) => m.home === "pcf").map((m) => m.text);
test("today's modules carry APQC's words as the comment above each element", () => assert.deepEqual(commentProblems(sources, pcf, defs), []));
test("a reworded APQC name in the comment fails", () => assert.ok(commentProblems(sources.map((t) => t.replace('name: "Establish service delivery governance"', 'name: "Establish governance"')), pcf, defs).some((x) => /^5\.1\.1: APQC's name and definition/.test(x))));
test("a reworded APQC definition in the comment fails", () => assert.ok(commentProblems(sources.map((t) => t.replace("Establishing service delivery governance through", "Setting up governance through")), pcf, defs).some((x) => /^5\.1\.1: /.test(x))));
test("an APQC comment moved away from its element fails", () => assert.ok(commentProblems(sources.map((t) => t.replace("\nexport const e5_1_1: Element", "\n\nexport const e5_1_1: Element")), pcf, defs).some((x) => /^5\.1\.1: /.test(x))));
test("an APQC comment line the source does not give fails", () => assert.ok(commentProblems([...sources, '// APQC PCF 8.0, element 1, name: "Invented"'], pcf, defs).some((x) => /does not give/.test(x))));
test("an element holds none of APQC's words as data", () => assert.ok(pcfElements.every((e) => !("apqc" in e))));
test("an element pcf.json lacks fails", () => fails([...pcfElements, { ...pcfElements[3], id: "1.1.99" }], /1\.1\.99: not an element/));
test("a value outside the metamodel fails", () => fails(swap("1.1.1", (e) => ({ ...e, outputs: "a report" } as unknown as Element)), /does not decode/));
test("a proposal claiming a grade its evidence does not earn fails", () => {
  fails(swap("1.1.1", (e) => ({ ...e, purpose: { _tag: "Proposed", value: "words APQC never wrote", source: "x", p: 0.99, grades: ["grounded"] } })), /1\.1\.1: purpose claims a grade/);
  assert.deepEqual(elementProblems(swap("1.1.1", (e) => ({ ...e, purpose: { _tag: "Proposed", value: "assessing all forces", source: "x", p: 0.99, grades: ["grounded"] } })), pcf, defs, baseline), []);
});
test("a proposed output type is not held to the rules until it is verified or declared", () => {
  assert.deepEqual(elementProblems(swap("1.1", (e) => ({ ...e, output_types: { _tag: "Proposed", value: ["compiled"], source: "x", p: null, grades: [] } })), pcf, defs, baseline), []);
});
test("a broken output-type rule fails", () => fails(swap("1.1", (e) => ({ ...e, output_types: ["compiled"] })).map((e) => e.id === "1.1.1" ? { ...e, output_types: ["stored" as const] } : e), /granted|undeclared/));
test("more holes than the baseline fails, fewer passes", () => {
  fails(pcfElements, /function 1: \d+ holes, more than/, { ...baseline, holes: { ...baseline.holes, "1": (baseline.holes["1"] ?? 0) - 1 } });
  fails(pcfElements, /function 1: \d+ unverified slots, more than/, { ...baseline, unverified: { ...baseline.unverified, "1": (baseline.unverified["1"] ?? 0) - 1 } });
  const filled = swap("1.1.1", (e) => ({ ...e, purpose: "understand the forces outside the business that can affect it", conditions: [] }));
  assert.deepEqual(elementProblems(filled, pcf, defs, baseline), []);
  assert.equal(hole("x")._tag, "Hole");
});

test("a level 1 contract verified by a person that its processes fit passes; one they read or write past fails", () => {
  const fn = pcfElements.find((e) => e.id === "1.0")!;
  const contract = (inputs: string[], outputs: string[]) => ({
    ...fn,
    inputs: { _tag: "Verified" as const, value: inputs.map((id) => ({ record: ref(id), place: "inside" as const })), method: "person" as const },
    outputs: { _tag: "Verified" as const, value: outputs.map((id) => ({ record: ref(id), type: "stored" as const, place: "inside" as const })), method: "person" as const },
  });
  const proc = (e: Element): Element => e.id === "1.1.1"
    ? { ...e, inputs: [{ record: ref("market-data"), place: "outside" }], outputs: [{ record: ref("environment-assessment"), type: "computed", place: "inside" }] }
    : e;
  const els = (f: Element) => pcfElements.map((e) => e.id === "1.0" ? f : proc(e));
  assert.deepEqual(elementProblems(els(contract(["market-data"], ["environment-assessment"])), pcf, defs, baseline), []);
  fails(els(contract([], ["environment-assessment"])), /1\.1: outside-contract: reads market-data/);
  fails(els(contract(["market-data"], [])), /1\.1: outside-contract: writes environment-assessment/);
  fails(els({ ...contract(["market-data"], ["environment-assessment"]), controls: { _tag: "Verified", value: [], method: "covered" } }), /1\.0: contract-by-person/);
});

for (const [name, ok] of results) console.log(`${ok ? "pass" : "FAIL"}  ${name}`);
if (results.some(([, ok]) => !ok)) process.exit(1);
console.log("all passed");
