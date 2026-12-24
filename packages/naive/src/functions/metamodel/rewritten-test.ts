// Tests the rewritten element (EE-483): the element stores no name and no definition, code prints both from the slots
// with no model, the comment above each rewritten element and the one file of definitions hold exactly what the slots
// print (EL-7, EL-8), a rewritten element fills its verb, its object and every part of its head noun's template (EL-3,
// EL-5), every head noun template is keyed to a noun the ontology holds (EL-4), and 5.1.1 is written in full with
// every value of ours a suggestion (EL-9).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Element, hole, isProposed, open } from "./element.ts";
import { Governance, HEAD_NOUNS, headNoun, headNounProblems } from "./head-nouns.ts";
import { definitionPieces, OURS, OURS_FILE, oursComment, oursProblems, oursSource, ourDefinition, ourName, withOurs } from "./prose.ts";
import { rewriteProblems, unwritten } from "./rewritten.ts";
import { pcfElements } from "./pcf-elements.ts";
import { e5_1_1 } from "../service-delivery/5.1-establish-service-delivery-governance-and-strategies/5.1.1-establish-service-delivery-governance/element.ts";
import { ServiceLevel } from "../../records/types/service-level.record.ts";
import { elementId } from "../../core/element-id.ts";

const results: [string, boolean][] = [];
const test = (name: string, fn: () => void) => {
  try { fn(); results.push([name, true]); } catch (e) { results.push([name, false]); console.error(name, e); }
};
const ROOT = fileURLToPath(new URL("../../../../..", import.meta.url));
const read = (p: string) => readFileSync(`${ROOT}${p}`, "utf8");
const MODULE = "packages/naive/src/functions/service-delivery/5.1-establish-service-delivery-governance-and-strategies/5.1.1-establish-service-delivery-governance/element.ts";

const BELOW = "packages/naive/src/functions/service-delivery/5.1-establish-service-delivery-governance-and-strategies/5.1.1-establish-service-delivery-governance/5.1.1.1-set-up-and-maintain-service-delivery-governance-and-management-system/element.ts";
const NAME = "Establish the governance of service delivery";
const DEFINITION = "Establish the governance of service delivery, so that decisions about service delivery are made by the right party, under known rules, and can be checked and changed. The decisions it governs are the scope change decision, the deliverable sign off decision, the offer change decision and the delivery direction decision. Who holds each decision is stated by the decision rights record. Each decision is held to the service level record that activity 5.1.1.2 writes. Whether the rules are kept is seen from service performance, which process 5.3.4 computes. A broken rule is answered by a remedy request that process 5.3.4 raises. The governance itself changes only by the delivery governance decision. It starts when a service offer is first approved, a governance review falls due or shortfalls form a pattern. It reads the service offer, service engagement, goal, spend register, timesheet and survey records. It is held to the decision rights record. The delivery lead performs it. It writes the service level record. It computes engagement margin.";

const objectOfE = () => {
  const o = e5_1_1.object;
  if (!isProposed(o) && (typeof o !== "object" || o === null || "_tag" in o)) throw new Error("5.1.1's object is not written");
  return (isProposed(o) ? o.value : o) as Exclude<Element["object"], { _tag: string }>;
};

test("the element type has no field for a name or a definition, ours or APQC's", () => {
  const fields = Object.keys(Element.fields);
  for (const f of ["name", "definition"]) assert.ok(!fields.includes(f), `Element has ${f}`);
  assert.ok(!("name" in e5_1_1) && !("definition" in e5_1_1));
});

test("5.1.1 prints our name and our definition from its slots", () => {
  assert.equal(ourName(e5_1_1), NAME);
  assert.equal(ourDefinition(e5_1_1), DEFINITION);
});

test("a slot or a part that is a hole adds no sentence, and the rest still print", () => {
  const noInputs: Element = { ...e5_1_1, inputs: hole("x") };
  const d = ourDefinition(noInputs) ?? "";
  assert.ok(!d.includes("It reads"), d);
  assert.ok(d.startsWith(`${NAME}, so that`) && d.includes("It writes the service level record."), d);
  const o = objectOfE();
  const noRemedy: Element = { ...e5_1_1, object: { ...o, parts: { ...o.parts, remedy: hole("x") } } };
  assert.ok(!(ourDefinition(noRemedy) ?? "").includes("A broken rule"));
});

test("no name, no definition and no comment while the verb or the object is a hole", () => {
  const noObject: Element = { ...e5_1_1, object: hole("x") };
  const noVerb: Element = { ...e5_1_1, verb: { ...e5_1_1.verb, content: hole("x") } };
  for (const e of [noObject, noVerb]) {
    assert.equal(ourName(e), undefined);
    assert.equal(ourDefinition(e), undefined);
    assert.deepEqual(oursComment(e), []);
  }
});

test("the printed definition keeps each named thing as a piece, so a page can link it", () => {
  const pieces = definitionPieces(e5_1_1) ?? [];
  assert.ok(pieces.some((p) => "thing" in p && p.thing === ServiceLevel));
  assert.ok(pieces.some((p) => "element" in p && p.element === "5.3.4"));
  assert.ok(pieces.some((p) => "thing" in p && p.thing === Governance));
});

test("a rewritten element fills its verb, its object and every part of its template, and no other part", () => {
  assert.deepEqual(rewriteProblems(e5_1_1), []);
  assert.equal(unwritten(e5_1_1), false);
  const o = objectOfE();
  const { remedy: _gone, ...fewer } = o.parts;
  void _gone;
  const holed: Element = { ...e5_1_1, object: { ...o, parts: { ...o.parts, remedy: hole("x") } } };
  const left: Element = { ...e5_1_1, object: { ...o, parts: fewer } };
  const extra: Element = { ...e5_1_1, object: { ...o, parts: { ...o.parts, budget: { none: "not a part" } } } };
  const noVerb: Element = { ...e5_1_1, verb: { ...e5_1_1.verb, content: hole("x") } };
  assert.match(rewriteProblems(holed).join("\n"), /5\.1\.1: EL-5: .*remedy/);
  assert.match(rewriteProblems(left).join("\n"), /5\.1\.1: EL-5: .*remedy/);
  assert.match(rewriteProblems(extra).join("\n"), /5\.1\.1: EL-5: .*budget/);
  assert.match(rewriteProblems(noVerb).join("\n"), /5\.1\.1: EL-3/);
  const blank = open({ id: "5.1.2", level: 3, parent: elementId("5.1"), pcf_id: null });
  assert.equal(unwritten(blank), true);
  assert.deepEqual(rewriteProblems(blank), []);
});

test("every head noun template is keyed to a noun the ontology holds, and a missing, retired or rejected noun fails", () => {
  const ontology = (JSON.parse(read("packages/naive/src/terms/ontology.json")) as { nouns: { noun: string, status: string }[] }).nouns;
  assert.ok(ontology.some((n) => n.noun === Governance.noun));
  assert.deepEqual(headNounProblems(HEAD_NOUNS, ontology), []);
  const stray = headNoun({ noun: "stewardship", purpose: "p", phrase: "the stewardship of {subject}", parts: {} });
  assert.match(headNounProblems([stray], ontology).join("\n"), /stewardship/);
  assert.match(headNounProblems([Governance], [{ noun: "governance", status: "retired" }]).join("\n"), /governance/);
  assert.match(headNounProblems([Governance], [{ noun: "governance", status: "rejected" }]).join("\n"), /governance/);
  assert.match(headNounProblems([Governance, Governance], ontology).join("\n"), /governance/);
});

test("the comment above 5.1.1 and the file of definitions hold exactly what the slots print", () => {
  const text = read(MODULE), file = read(OURS_FILE);
  assert.deepEqual(oursComment(e5_1_1), [`${OURS}name: ${JSON.stringify(NAME)}`, `${OURS}definition: ${JSON.stringify(DEFINITION)}`]);
  assert.ok(text.includes(`${oursComment(e5_1_1).join("\n")}\nexport const e5_1_1: Element = {`));
  assert.equal(withOurs(text, pcfElements), text);
  assert.equal(file, oursSource(pcfElements));
  assert.deepEqual(oursProblems([{ path: MODULE, text }], file, pcfElements), []);
});

test("a line edited by hand, a stale line or a line above an element that is not rewritten fails, naming the file", () => {
  const text = read(MODULE), file = read(OURS_FILE);
  const edited = text.replace("so that decisions about", "so that choices about");
  assert.notEqual(edited, text);
  assert.match(oursProblems([{ path: MODULE, text: edited }], file, pcfElements).join("\n"), /5\.1\.1-[^/]*\/element\.ts/);
  assert.match(oursProblems([{ path: MODULE, text }], file.replace("delivery lead", "service lead"), pcfElements).join("\n"), /our-definitions\.ts/);
  const stray = read(BELOW).replace("export const e5_1_1_1: Element = {", `${OURS}name: "Set up a system"\nexport const e5_1_1_1: Element = {`);
  assert.ok(stray.includes("Set up a system"));
  assert.match(oursProblems([{ path: BELOW, text: stray }], file, pcfElements).join("\n"), /5\.1\.1\.1-[^/]*\/element\.ts/);
  const stale: Element = { ...e5_1_1, inputs: hole("x") };
  assert.match(oursProblems([{ path: MODULE, text }], file, [stale]).join("\n"), /5\.1\.1-[^/]*\/element\.ts/);
});

test("the file of definitions holds every rewritten element and no other", () => {
  const blank = open({ id: "5.1.2", level: 3, parent: elementId("5.1"), pcf_id: null });
  const source = oursSource([e5_1_1, blank]);
  assert.ok(source.includes(`"5.1.1": { name: ${JSON.stringify(NAME)}, definition: ${JSON.stringify(DEFINITION)} }`), source);
  assert.ok(!source.includes(`"5.1.2"`));
  assert.equal((oursSource(pcfElements).match(/^ {2}"/gm) ?? []).length, pcfElements.filter((e) => !unwritten(e)).length);
});

test("every value of ours in 5.1.1 is a suggestion until a person confirms it", () => {
  for (const [part, slot] of Object.entries(objectOfE().parts)) assert.ok(isProposed(slot), `part ${part} is not a suggestion`);
  for (const s of ["outputs", "output_types", "inputs", "controls", "mechanism", "trigger"] as const) assert.ok(isProposed(e5_1_1[s]), `${s} is not a suggestion`);
  assert.equal(objectOfE().head, Governance);
});

for (const [name, ok] of results) console.log(`${ok ? "pass" : "FAIL"}  ${name}`);
if (results.some(([, ok]) => !ok)) process.exit(1);
console.log("all passed");
