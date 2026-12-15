// Tests the explicit element: a full element decodes, a wrong output type is refused, holes are counted,
// and each output-type rule has a case that passes and a case that fails.
import assert from "node:assert/strict";
import { decodeElement, familyRule, hole, holes, stepRule, treeProblems, type Element } from "./element.ts";

const results: [string, boolean][] = [];
const test = (name: string, fn: () => void) => {
  try { fn(); results.push([name, true]); } catch (e) { results.push([name, false]); console.error(name, e); }
};

const open = (id: string, level: Element["level"], parent: string | null, types: Element["output_types"]): Element => ({
  id, level, parent, apqc: null,
  verb: { generic: hole("not classified"), content: hole("not classified") },
  outputs: hole("not declared"), output_types: types,
  inputs: hole("x"), controls: hole("x"), mechanism: hole("x"), trigger: hole("x"),
  conditions: hole("x"), purpose: hole("x"), needs: hole("x"), arrows: hole("x"),
});

test("a filled element decodes, and a hole is a value", () => {
  const e = decodeElement({
    id: "12.4.4", level: 3, parent: "12.4",
    apqc: { pcf_id: 17040, name: "Ensure compliance", definition: "Ensuring the organization's compliance position." },
    verb: { generic: "manage", content: "comply" },
    outputs: [{ record_type: "compliance-assessment", type: "computed", place: "inside" }],
    output_types: ["computed"], inputs: [], controls: [{ ref: "compliance-policy", source: "11.2.1" }],
    mechanism: { role: "compliance officer" }, trigger: { kind: "schedule", ref: "quarterly" },
    conditions: [], purpose: { _tag: "Hole", reason: "not stated" }, needs: [], arrows: [],
  });
  assert.deepEqual(holes(e), ["purpose"]);
});

test("an output type outside the four is refused", () => {
  assert.throws(() => decodeElement({ ...open("1", 1, "0", ["stored"]), output_types: ["guessed"] }));
});

test("a step with one output type passes, a step with two fails", () => {
  assert.deepEqual(stepRule(open("s", 6, "t", ["computed"])), []);
  assert.equal(stepRule(open("s", 6, "t", ["computed", "stored"]))[0]?.rule, "one-type-per-step");
});

test("a step's outputs must carry its type", () => {
  const s = { ...open("s", 6, "t", ["computed"]), outputs: [{ record_type: "r", type: "stored" as const, place: "inside" as const }] };
  assert.equal(stepRule(s)[0]?.rule, "step-type-matches-output");
});

test("a parent whose set is its children's union passes", () => {
  const p = open("p", 4, "g", ["stored", "computed"]);
  assert.deepEqual(familyRule(p, [open("a", 5, "p", ["stored"]), open("b", 5, "p", ["computed"])]), []);
});

test("an ungranted child type fails as granted and undeclared; an unused grant fails as phantom", () => {
  const p = open("p", 4, "g", ["stored", "compiled"]);
  const rules = familyRule(p, [open("a", 5, "p", ["stored", "decision"])]).map((x) => x.rule).sort();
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

for (const [name, ok] of results) console.log(`${ok ? "pass" : "FAIL"}  ${name}`);
if (results.some(([, ok]) => !ok)) process.exit(1);
console.log("all passed");
