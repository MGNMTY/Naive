// Tests the explicit element: a full element decodes, a wrong output type is refused, holes are counted,
// and each output-type rule has a case that passes and a case that fails.
import assert from "node:assert/strict";
import { contractRule, decodeElement, familyRule, hole, holes, personRule, stepRule, treeProblems, type Element, type Input, type Output } from "./element.ts";
import { owed } from "../../records/record-type.ts";
import { elementId } from "../../core/element-id.ts";
import { Governance } from "./head-nouns.ts";
const ref = (id: string) => owed(id, "record-type", "a name a test uses");

const results: [string, boolean][] = [];
const test = (name: string, fn: () => void) => {
  try { fn(); results.push([name, true]); } catch (e) { results.push([name, false]); console.error(name, e); }
};

const open = (id: string, level: Element["level"], parent: string | null, types: Element["output_types"]): Element => ({
  id, level, parent: parent === null ? null : elementId(parent), pcf_id: null,
  verb: { generic: hole("not classified"), content: hole("not classified") }, object: hole("not derived"),
  outputs: hole("not declared"), output_types: types,
  inputs: hole("x"), controls: hole("x"), mechanism: hole("x"), trigger: hole("x"),
  conditions: hole("x"), purpose: hole("x"), arrows: hole("x"),
});

test("a filled element decodes, and a hole is a value", () => {
  const e = decodeElement({
    id: "12.4.4", level: 3, parent: "12.4",
    pcf_id: 17040,
    verb: { generic: "manage", content: "comply" },
    object: { head: Governance, subject: { of: "12.0", words: "compliance" }, parts: { rules: { record: ref("regulation") }, watching: { computed: owed("compliance-position", "computation", "a name a test uses"), from: "12.4.4" }, remedy: { _tag: "Proposed", value: { request: owed("remedy", "request", "a name a test uses"), raised_by: "12.4.4" }, source: "a view", p: null, grades: [] }, amendment: { none: "the rules are outside the business" } } },
    outputs: [{ record: ref("compliance-assessment"), type: "computed", place: "inside" }],
    output_types: ["computed"], inputs: [{ record: ref("regulation"), place: "outside", origin: "original" }],
    controls: [{ ref: ref("compliance-policy"), source: elementId("11.2.1") }],
    mechanism: { role: owed("compliance-officer", "role", "a name a test uses"), place: "inside" }, trigger: [{ kind: "schedule", ref: owed("quarterly", "trigger", "a name a test uses") }],
    conditions: [], purpose: { _tag: "Hole", reason: "not stated" }, arrows: [],
  });
  assert.deepEqual(holes(e), ["purpose"]);
});

test("an output type outside the three is refused, decision included; an input without a place is refused", () => {
  assert.throws(() => decodeElement({ ...open("1", 1, "0", ["stored"]), output_types: ["guessed"] }));
  assert.throws(() => decodeElement({ ...open("1", 1, "0", ["stored"]), output_types: ["decision"] }));
  assert.throws(() => decodeElement({ ...open("1", 1, "0", ["stored"]), inputs: [{ record: ref("goal") }] }));
});

test("a step with one output type passes, a step with two fails", () => {
  assert.deepEqual(stepRule(open("s", 6, "t", ["computed"])), []);
  assert.equal(stepRule(open("s", 6, "t", ["computed", "stored"]))[0]?.rule, "one-type-per-step");
});

test("a step's outputs must carry its type", () => {
  const s = { ...open("s", 6, "t", ["computed"]), outputs: [{ record: ref("r"), type: "stored" as const, place: "inside" as const }] };
  assert.equal(stepRule(s)[0]?.rule, "step-type-matches-output");
});

test("a parent whose set is its children's union passes", () => {
  const p = open("p", 4, "g", ["stored", "computed"]);
  assert.deepEqual(familyRule(p, [open("a", 5, "p", ["stored"]), open("b", 5, "p", ["computed"])]), []);
});

test("an ungranted child type fails as granted and undeclared; an unused grant fails as phantom", () => {
  const p = open("p", 4, "g", ["stored", "compiled"]);
  const rules = familyRule(p, [open("a", 5, "p", ["stored", "computed"])]).map((x) => x.rule).sort();
  assert.deepEqual(rules, ["granted", "phantom", "undeclared"]);
});

test("a child with open types skips the phantom rule; a child at the wrong level fails", () => {
  const p = open("p", 4, "g", ["stored", "compiled"]);
  assert.deepEqual(familyRule(p, [open("a", 5, "p", ["stored"]), open("b", 5, "p", hole("x"))]), []);
  assert.equal(familyRule(p, [open("c", 6, "p", ["stored"])])[0]?.rule, "level");
});

test("treeProblems walks a tree", () => {
  const tree = [open("p", 5, null, ["stored"]), open("s1", 6, "p", ["stored"]), open("s2", 6, "p", ["stored", "computed"])];
  assert.deepEqual(treeProblems(tree).map((x) => x.rule).sort(), ["granted", "one-type-per-step", "undeclared"]);
});

const ins = (...r: string[]): Input[] => r.map((id) => ({ record: ref(id), place: "inside" }));
const outs = (...r: string[]): Output[] => r.map((id) => ({ record: ref(id), type: "stored", place: "inside" }));
const fn = (i: Element["inputs"], o: Element["outputs"]): Element => ({ ...open("9.0", 1, "0", ["stored"]), inputs: i, outputs: o });
const proc = (id: string, i: Input[], o: Output[]): Element => ({ ...open(id, 3, "9.2", hole("x")), inputs: i, outputs: o });
const g = open("9.2", 2, "9.0", hole("x"));

test("a level 1 slot verified by a person passes; verified by a structural proof fails", () => {
  assert.deepEqual(personRule(fn({ _tag: "Verified", value: ins("goal"), method: "person" }, hole("x"))), []);
  assert.equal(personRule(fn({ _tag: "Verified", value: ins("goal"), method: "producer" }, hole("x")))[0]?.rule, "contract-by-person");
  assert.deepEqual(personRule({ ...open("9.2.1", 3, "9.2", hole("x")), inputs: { _tag: "Verified", value: ins("goal"), method: "producer" } }), []);
});

test("process groups whose computed ICOM fits the level 1 contract pass", () => {
  const f = fn({ _tag: "Verified", value: ins("goal"), method: "person" }, { _tag: "Verified", value: outs("budget-line", "budget"), method: "person" });
  const kids = [proc("9.2.1", ins("goal"), outs("budget-line")), proc("9.2.3", ins("budget-line"), outs("budget"))];
  assert.deepEqual(contractRule(f, [g], () => kids), []);
});

test("an outside input level 1 does not supply, or an output level 1 does not declare, is outside the contract", () => {
  const f = fn({ _tag: "Verified", value: ins("goal"), method: "person" }, { _tag: "Verified", value: outs("budget"), method: "person" });
  const kids = [proc("9.2.1", ins("goal", "bank-statement"), outs("budget-line")), proc("9.2.3", ins("budget-line"), outs("budget"))];
  const found = contractRule(f, [g], () => kids);
  assert.deepEqual(found.map((x) => x.rule), ["outside-contract", "outside-contract"]);
  assert.ok(found.some((x) => /reads bank-statement/.test(x.detail)) && found.some((x) => /writes budget-line/.test(x.detail)));
});

test("the contract rule waits until level 1 inputs and outputs are both verified", () => {
  const kids = [proc("9.2.1", ins("bank-statement"), outs("budget-line"))];
  assert.deepEqual(contractRule(fn(ins("goal"), outs("budget")), [g], () => kids), []);
  assert.deepEqual(contractRule(fn({ _tag: "Verified", value: ins("goal"), method: "person" }, hole("x")), [g], () => kids), []);
});

test("treeProblems runs the contract rule over a function's groups and processes", () => {
  const f = fn({ _tag: "Verified", value: ins(), method: "person" }, { _tag: "Verified", value: outs(), method: "person" });
  assert.deepEqual(treeProblems([f, g, proc("9.2.1", [], outs("budget-line"))]).map((x) => x.rule), ["outside-contract"]);
});

for (const [name, ok] of results) console.log(`${ok ? "pass" : "FAIL"}  ${name}`);
if (results.some(([, ok]) => !ok)) process.exit(1);
console.log("all passed");
