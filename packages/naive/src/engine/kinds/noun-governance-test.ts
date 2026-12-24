// The noun governance is admitted (EE-488): the noun kind run over the real noun, its standard and its decision.
//
// Noun files are a later build (EE-404), so ontology.json cannot hold `admitted_by` yet. This test holds the admission
// instead: it takes the noun's text from ontology.json, gets the check's verdict from the EE-095 term top-category and
// the standards catalog, and asks the noun kind to admit it by EE-488. The decision holds the hash of the text it
// admits, so a change to the noun's words fails here until a person decides again.
//
// Frozen by build spec governance-noun (docs/master/builds/governance-noun.json).
//
//   node packages/naive/src/engine/kinds/noun-governance-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import type { Actor, Instant, NodeState } from "../../../../kernel/src/machine/machine.ts";
import type { Decision, OntologyMetamodel, Standard } from "../../records/types/records.d.ts";
import { checkUpper } from "../../terms/upper-test.ts";
import { EMPTY, catalogFindings, nounState, textHash, transition } from "./noun.ts";
import type { Catalog, NounData, NounFile, NounState, NounText, Verdict } from "./noun.ts";

const root = new URL("../../../../../", import.meta.url).pathname;
const read = <T,>(path: string): T => JSON.parse(readFileSync(`${root}${path}`, "utf8")) as T;
const readIfThere = <T,>(path: string): T | null => (existsSync(`${root}${path}`) ? read<T>(path) : null);

const ID = "EE-488", STANDARD = "iso-37000", AGREED = "cmsg_01TRojivaFzywKqAKrsycdv89w4UVfthj1SzbHrL8bKcns";
const AT = "2026-12-21T22:13:00.000Z" as Instant;
const person: Actor = { kind: "person", id: "torian", verified: true };
const agent: Actor = { kind: "agent", id: "terms-agent", session: null };
const evaluator: Actor = { kind: "system", id: "naive:evaluator" };

const ontology = read<OntologyMetamodel>("packages/naive/src/terms/ontology.json");
const held = ontology.nouns.find((n) => n.noun === "governance");
assert.ok(held, "ontology.json holds governance");
const TEXT: NounText = { noun: held.noun, meaning: held.meaning, broader: (held.broader ?? []).join(", "), standard: held.standard };
const standard = readIfThere<Standard>(`packages/naive/src/terms/standards/${STANDARD}.json`);
const decision = readIfThere<Decision["decisions"][number]>(`docs/decisions/${ID}.json`);

/** The check of the noun contract on governance's current text: one top category, by the EE-095 engine, and a live standard. */
function verdict(): Verdict {
  const { problems, topOf } = checkUpper(ontology, read("packages/naive/src/terms/admitted.json"));
  const failed = [...problems];
  if (topOf.get(TEXT.noun) !== "process") failed.push(`its top category is ${topOf.get(TEXT.noun) ?? "none"}, not process`);
  if (TEXT.standard !== standard?.id || (standard.status !== "mapped" && standard.status !== "adopted")) failed.push(`its standard ${TEXT.standard} is not adopted or mapped in the standards catalog`);
  return { hash: textHash(TEXT), pass: failed.length === 0, failed };
}

const START: NodeState<NounState, NounData> = { s: "absent", data: EMPTY, causes: [] };
const proposed = () => {
  const a = transition(START, "propose", TEXT, person, AT);
  assert.equal(a.moved, true);
  return a.to;
};
const checked = () => {
  const a = transition(proposed(), "check", verdict(), evaluator, AT);
  assert.equal(a.moved, true);
  return a.to;
};

const file: NounFile = { ...TEXT, admitted_by: ID };
const catalog = (over: Partial<Catalog> = {}): Catalog => ({
  nouns: [file],
  // An EE decision in force that names a person's message is a decided decision (the noun kind page, "Who moves it").
  decisions: new Map(decision ? [[decision.id, { status: decision.status === "in-force" ? "decided" : decision.status, by_person: (decision.why ?? "").includes(AGREED) }]] : []),
  verdicts: new Map([[TEXT.noun, verdict()]]),
  code: [{ noun: TEXT.noun, where: "packages/naive/src/functions/metamodel/head-nouns.ts" }],
  designs: [],
  allow: new Set(),
  ...over,
});

test("governance is a live noun, no longer proposed, resting on ISO 37000 and under process alone", () => {
  assert.equal(held.status, "new");
  assert.equal(held.standard, STANDARD);
  assert.deepEqual(verdict().failed, []);
});

test("the standards catalog holds ISO 37000 as mapped, with its coverage unproven", () => {
  assert.ok(standard, `the standards catalog holds ${STANDARD}`);
  assert.equal(standard.identifier, "ISO 37000:2021");
  assert.equal(standard.status, "mapped");
  assert.equal(standard.copyright, "restricted");
  assert.equal(standard.checked, null, "nobody has read the text");
  assert.match(standard.note ?? "", /Coverage unproven: source text not held/);
  assert.ok(standard.used_by.nouns.includes("governance"));
});

test("the noun kind admits it by the decision, holds an agent's admit and refuses one with no check", () => {
  const yes = transition(checked(), "admit", { admitted_by: ID }, person, AT);
  assert.equal(yes.moved, true, JSON.stringify(yes.refused));
  assert.equal(yes.to.s, "admitted");
  assert.equal(yes.to.data.admitted_by, ID);
  assert.equal(nounState(file), "admitted");
  assert.equal(transition(checked(), "admit", { admitted_by: ID }, agent, AT).moved, false);
  assert.equal(transition(proposed(), "admit", { admitted_by: ID }, person, AT).moved, false);
});

test("the decision is in force, names the person's message and holds the hash of the text it admits", () => {
  assert.ok(decision, `docs/decisions/${ID}.json exists`);
  assert.equal(decision.status, "in-force");
  assert.ok((decision.why ?? "").includes(AGREED));
  assert.ok(decision.decision.includes(textHash(TEXT)), `${ID} admits another text than ontology.json holds (${textHash(TEXT)}): a person decides again`);
});

test("the five rules find nothing on governance, and without the decision they name it", () => {
  assert.deepEqual(catalogFindings(catalog()), []);
  assert.deepEqual(catalogFindings(catalog({ decisions: new Map() })).map((f) => f.rule), ["OnlyPersonAdmits"]);
});
