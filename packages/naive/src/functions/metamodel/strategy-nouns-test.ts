// The twelve nouns Strategy 1.1 waits on are admitted (EE-495): the noun kind run over each real noun, its standard and
// its decision, as packages/naive/src/engine/kinds/noun-governance-test.ts does for governance. It sits here, and
// not beside that test, because it reads the head noun templates and the elements, and engine imports nothing of functions.
//
// Noun files are a later build (EE-404), so ontology.json cannot hold `admitted_by` yet. This test holds the admissions
// instead: it takes each noun's text from ontology.json, gets the check's verdict from the EE-095 term top-category and
// the standards catalog, and asks the noun kind to admit it by EE-495. The decision holds the hash of each text it
// admits, so a change to one noun's words fails here until a person decides again.
//
// Frozen by build spec strategy-nouns-admitted (docs/master/builds/strategy-nouns-admitted.json).
//
//   node packages/naive/src/functions/metamodel/strategy-nouns-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import type { Actor, Instant, NodeState } from "../../../../kernel/src/machine/machine.ts";
import type { Decision, OntologyMetamodel, Standard } from "../../records/types/records.d.ts";
import { readSchema } from "../../records/index.ts";
import { HEAD_NOUNS } from "./head-nouns.ts";
import { pcfElements } from "./pcf-elements.ts";
import { valueOf } from "./prose.ts";
import { checkUpper } from "../../terms/upper-test.ts";
import { EMPTY, catalogFindings, nounState, textHash, transition } from "../../engine/kinds/noun.ts";
import type { Catalog, Citation, NounData, NounFile, NounState, NounText, Verdict } from "../../engine/kinds/noun.ts";

const root = new URL("../../../../../", import.meta.url).pathname;
const read = <T,>(path: string): T => JSON.parse(readFileSync(`${root}${path}`, "utf8")) as T;
const readIfThere = <T,>(path: string): T | null => (existsSync(`${root}${path}`) ? read<T>(path) : null);

const ID = "EE-495";
/** The three decision cards, one per question, and the nouns each admits. */
const ISO_CARD = "cmsg_01TRojivaFzywKqAKrsycdv833pCR9JtYiZyarJZimMUwi";
const HELD_CARD = "cmsg_01TRojivaFzywKqAKrsycdv8Usan9m19qQFGyhAsUe4BW8";
const OWN_CARD = "cmsg_01TRojivaFzywKqAKrsycdv8W3YfkZ77BpvLmSoEV35foi";
const CARDS: readonly string[] = [ISO_CARD, HELD_CARD, OWN_CARD];
const AT = "2026-12-22T03:34:00.000Z" as Instant;
const person: Actor = { kind: "person", id: "torian", verified: true };
const agent: Actor = { kind: "agent", id: "terms-agent", session: null };
const evaluator: Actor = { kind: "system", id: "naive:evaluator" };

/** Each admitted noun: the card that admitted it, its one top category and the standard its meaning rests on. */
const ADMITTED: readonly { readonly noun: string; readonly card: string; readonly top: string; readonly standard: string }[] = [
  { noun: "business environment", card: ISO_CARD, top: "information artifact", standard: "iso-9000" },
  { noun: "vision", card: ISO_CARD, top: "information artifact", standard: "iso-9000" },
  { noun: "competence", card: ISO_CARD, top: "capacity", standard: "iso-9000" },
  { noun: "stakeholder", card: ISO_CARD, top: "capacity", standard: "iso-9000" },
  { noun: "decision", card: HELD_CARD, top: "information artifact", standard: "established" },
  { noun: "market", card: HELD_CARD, top: "party", standard: "established" },
  { noun: "technology", card: HELD_CARD, top: "information artifact", standard: "established" },
  { noun: "competitor", card: HELD_CARD, top: "capacity", standard: "established" },
  { noun: "need", card: OWN_CARD, top: "capacity", standard: "established" },
  { noun: "business concept", card: OWN_CARD, top: "information artifact", standard: "apqc-pcf" },
  { noun: "metric", card: OWN_CARD, top: "characteristic", standard: "established" },
  { noun: "intellectual property", card: OWN_CARD, top: "capacity", standard: "wipo-convention" },
];

const ontology = read<OntologyMetamodel>("packages/naive/src/terms/ontology.json");
const upper = checkUpper(ontology, read("packages/naive/src/terms/admitted.json"));
const heldOf = (noun: string) => {
  const held = ontology.nouns.find((n) => n.noun === noun);
  assert.ok(held, `ontology.json holds ${noun}`);
  return held;
};
const textOf = (noun: string): NounText => {
  const held = heldOf(noun);
  return { noun: held.noun, meaning: held.meaning, broader: (held.broader ?? []).join(", "), standard: held.standard };
};
const standardOf = (id: string): Standard | null => readIfThere<Standard>(`packages/naive/src/terms/standards/${id}.json`);
const decision = readIfThere<Decision["decisions"][number]>(`docs/decisions/${ID}.json`);

/** The check of the noun contract on a noun's current text: its one top category by the EE-095 engine, and a live
 *  standard, or `established` with the usage that names whose meaning it takes. */
function verdict(noun: string, top: string | null): Verdict {
  const text = textOf(noun);
  const failed = [...upper.problems];
  const found = upper.topOf.get(noun);
  if (found === undefined || (top !== null && found !== top)) failed.push(`its top category is ${found ?? "none"}, not ${top ?? "one of the seven"}`);
  if (text.standard === "established") {
    if (!heldOf(noun).usage) failed.push("it follows an established usage and names none");
  } else {
    const s = standardOf(text.standard);
    if (s === null || (s.status !== "mapped" && s.status !== "adopted")) failed.push(`its standard ${text.standard} is not adopted or mapped in the standards catalog`);
    else if (!s.used_by.nouns.includes(noun)) failed.push(`its standard ${s.id} does not list it`);
  }
  return { hash: textHash(text), pass: failed.length === 0, failed };
}

const START: NodeState<NounState, NounData> = { s: "absent", data: EMPTY, causes: [] };
const proposed = (noun: string) => {
  const a = transition(START, "propose", textOf(noun), person, AT);
  assert.equal(a.moved, true);
  return a.to;
};
const checked = (noun: string, top: string) => {
  const a = transition(proposed(noun), "check", verdict(noun, top), evaluator, AT);
  assert.equal(a.moved, true);
  return a.to;
};

/** Every decision in force that names a person's message: a decided decision (the noun kind page, "Who moves it"). */
const DECIDED = readdirSync(`${root}docs/decisions`).filter((f) => /^EE-\d+\.json$/.test(f))
  .map((f) => read<Decision["decisions"][number]>(`docs/decisions/${f}`))
  .filter((d) => d.status === "in-force" && /cmsg_[0-9A-Za-z]+/.test(d.why ?? ""));
const LIVE = ontology.nouns.filter((n) => n.status !== "retired").map((n) => textOf(n.noun));
/** The live nouns as noun files: `admitted_by` is the decided decision that holds the hash of the noun's current text. */
const files = (decisions: typeof DECIDED): NounFile[] => LIVE.map((text) => {
  const by = decisions.find((d) => d.decision.includes(textHash(text)));
  return by === undefined ? text : { ...text, admitted_by: by.id };
});
/** Every head noun the code cites: the catalog's templates, and the template of every element's object. */
const CODE: readonly Citation[] = [
  ...HEAD_NOUNS.map((t) => ({ noun: t.noun, where: "packages/naive/src/functions/metamodel/head-nouns.ts" })),
  ...pcfElements.flatMap((e) => {
    const o = valueOf(e.object);
    return o === undefined ? [] : [{ noun: o.head.noun, where: `element ${e.id}` }];
  }),
];
const catalog = (decisions = DECIDED): Catalog => {
  const nouns = files(decisions);
  return {
    nouns,
    decisions: new Map(decisions.map((d) => [d.id, { status: "decided", by_person: true }])),
    verdicts: new Map(nouns.filter((n) => n.admitted_by !== undefined).map((n) => [n.noun, verdict(n.noun, null)])),
    code: CODE,
    designs: [],
    // No exception: code that cites a noun no decision admits is a finding (EE-404).
    allow: new Set(),
  };
};

for (const { noun, card, top, standard } of ADMITTED) {
  test(`${noun} is a live noun, no longer proposed, resting on ${standard} and under ${top} alone`, () => {
    const held = heldOf(noun);
    assert.ok(held.status === "new" || held.status === "kept", `its stored status is ${held.status}`);
    assert.equal(held.standard, standard);
    assert.deepEqual(verdict(noun, top).failed, []);
  });

  test(`the noun kind admits ${noun} by the decision, holds an agent's admit and refuses one with no check`, () => {
    const yes = transition(checked(noun, top), "admit", { admitted_by: ID }, person, AT);
    assert.equal(yes.moved, true, JSON.stringify(yes.refused));
    assert.equal(yes.to.s, "admitted");
    assert.equal(nounState({ ...textOf(noun), admitted_by: ID }), "admitted");
    assert.equal(transition(checked(noun, top), "admit", { admitted_by: ID }, agent, AT).moved, false);
    assert.equal(transition(proposed(noun), "admit", { admitted_by: ID }, person, AT).moved, false);
  });

  test(`the decision names the card that admitted ${noun} and holds the hash of its text`, () => {
    assert.ok(decision, `docs/decisions/${ID}.json exists`);
    assert.ok((decision.why ?? "").includes(card));
    const hash = textHash(textOf(noun));
    assert.ok(decision.decision.includes(`${noun} ${hash}`), `${ID} admits another text than ontology.json holds (${noun} ${hash}): a person decides again`);
  });
}

test("the decision is in force and names all three cards", () => {
  assert.ok(decision, `docs/decisions/${ID}.json exists`);
  assert.equal(decision.status, "in-force");
  for (const card of CARDS) assert.ok((decision.why ?? "").includes(card), card);
});

test("the standards catalog holds ISO 9000 and the WIPO Convention as mapped, each with its coverage unproven", () => {
  const iso = standardOf("iso-9000"), wipo = standardOf("wipo-convention");
  assert.ok(iso, "the standards catalog holds iso-9000");
  assert.ok(wipo, "the standards catalog holds wipo-convention");
  assert.match(iso.identifier ?? "", /^ISO 9000:\d{4}$/);
  assert.equal(iso.checked, null, "nobody has read the text of its definitions");
  assert.match(iso.note ?? "", /Coverage unproven: source text not held/);
  assert.match(wipo.note ?? "", /Coverage unproven/);
  for (const s of [iso, wipo]) {
    assert.equal(s.status, "mapped");
    assert.equal(s.copyright, "restricted");
    for (const a of ADMITTED) if (a.standard === s.id) assert.ok(s.used_by.nouns.includes(a.noun), `${s.id}: ${a.noun}`);
  }
});

test("competitor covers a substitute that is not a company, as its record type's kind alternative does", () => {
  const schema = readSchema("competitor") as { properties: { kind: { enum: string[] } } };
  assert.ok(schema.properties.kind.enum.includes("alternative"));
  assert.match(textOf("competitor").meaning, /alternative/);
  assert.match(textOf("competitor").meaning, /doing nothing/);
});

test("every head noun code cites is admitted, with no exception listed, competitor in Strategy's elements included", () => {
  assert.ok(CODE.some((c) => c.noun === "competitor" && c.where.startsWith("element 1.1.1.")), "Strategy's elements cite competitor");
  assert.deepEqual(catalogFindings(catalog()), []);
});

test("without the decision the same code is refused, naming competitor and the elements that cite it", () => {
  const found = catalogFindings(catalog(DECIDED.filter((d) => d.id !== ID)));
  assert.ok(DECIDED.some((d) => d.id === ID), `docs/decisions/${ID}.json exists`);
  assert.ok(found.length > 0);
  assert.ok(found.every((f) => f.rule === "CodeUsesAdmitted" && ADMITTED.some((a) => a.noun === f.noun)), JSON.stringify(found));
  assert.ok(found.some((f) => f.noun === "competitor" && f.why.startsWith("element 1.1.1.")));
});

test("a decision that names a noun and no person's message admits nothing", () => {
  assert.ok(decision, `docs/decisions/${ID}.json exists`);
  const c = catalog();
  const found = catalogFindings({ ...c, decisions: new Map([...c.decisions, [ID, { status: "decided", by_person: false }]]) });
  assert.deepEqual(found.map((f) => f.rule), ADMITTED.map(() => "OnlyPersonAdmits"));
  assert.deepEqual(found.map((f) => f.noun).sort(), ADMITTED.map((a) => a.noun).sort());
});

/** The admitted nouns with a head noun template of their own, besides competitor and technology, drafted before them. */
const TEMPLATES = ["business environment", "vision", "competence", "stakeholder", "decision", "need", "business concept", "metric", "intellectual property"];
for (const noun of TEMPLATES) {
  test(`${noun} has a head noun template whose every part has a sentence to print`, () => {
    const t = HEAD_NOUNS.find((h) => h.noun === noun);
    assert.ok(t, `head-nouns.ts holds a template for ${noun}`);
    assert.ok(t.phrase.includes(noun) && t.phrase.includes("{subject}"), t.phrase);
    assert.ok(t.purpose.includes("{subject}"), t.purpose);
    const parts = Object.entries(t.parts);
    assert.ok(parts.length > 1, "a template states its parts");
    for (const [part, p] of parts) {
      assert.equal(p.says.split("{x}").length, 2, `${part}: ${p.says}`);
      assert.ok(p.states.length > 0, part);
    }
    assert.equal(new Set(parts.map(([, p]) => p.says)).size, parts.length, "two parts print one sentence");
  });
}
