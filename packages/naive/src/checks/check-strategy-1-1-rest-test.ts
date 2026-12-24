// Tests the 32 elements of Strategy's process group 1.1 that build strategy-1-1-elements left waiting on a noun (EE-483,
// EE-495), and the programs of 1.1.4 and 1.1.5 (B15). One group of cases per process, so one process is run alone:
//
//   node --test-name-pattern "^process 1.1.4:" packages/naive/src/checks/check-strategy-1-1-rest-test.ts
//
// An element prints from its own slots and its own module, so a group reads no generated file. A slot is a value or a hole
// whose reason says who or what owes it. A program is held to its element both ways, to the controls over what one action
// sets off (EE-484), and to the done conditions of its process on records.
//
// Frozen by build spec strategy-1-1-rest (docs/master/builds/strategy-1-1-rest.json).
import { elementFile } from "../../importers/element-folder.ts";
import { APQC_NAME } from "../functions/metamodel/apqc-names.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { runPromise } from "../core/effect/run.ts";
import { controlProblems, readFanOut } from "../engine/action-controls.ts";
import { textHash } from "../engine/kinds/noun.ts";
import { unwritten, type Facts, type Program } from "../engine/program/program.ts";
import { isComputationRef } from "../records/computation.ts";
import { isOwed, isRecordRef } from "../records/record-type.ts";
import { routes } from "../records/routes/routes.ts";
import type { Decision, OntologyMetamodel } from "../records/types/records.d.ts";
import { isHole, isProposed, isVerified, SLOTS, type Element, type ElementObject } from "../functions/metamodel/element.ts";
import { HEAD_NOUNS, VisionTemplate } from "../functions/metamodel/head-nouns.ts";
import { pcfElements } from "../functions/metamodel/pcf-elements.ts";
import { ourDefinition, ourName, oursComment, valueOf } from "../functions/metamodel/prose.ts";
import { rewriteProblems, unwritten as notRewritten } from "../functions/metamodel/rewritten.ts";
import { allPrograms } from "../functions/programs.ts";
import { e5_1_1 } from "../functions/service-delivery/5.1-establish-service-delivery-governance-and-strategies/5.1.1-establish-service-delivery-governance/element.ts";
import { Vision } from "../records/types/vision.record.ts";
import { BUSINESS } from "../core/element-id.ts";
import { asWritten, contractProblems, triggerCycles, typeOfPlace, unionProblems } from "./check-programs.ts";

const ROOT = fileURLToPath(new URL("../../../..", import.meta.url));
const table = routes();
const typeOf = (place: string) => typeOfPlace(table, place);
const elementOf = (id: string): Element => {
  const e = pcfElements.find((x) => x.id === id);
  assert.ok(e, `no element ${id}`);
  return e;
};
const programOf = (id: string): Program => {
  const p = allPrograms.find((x) => x.id === id);
  assert.ok(p, `no program ${id}`);
  return p;
};

/** The nouns of each element's object, first noun first, as EE-495 resolves the words of APQC's name. */
const NOUNS: Readonly<Record<string, Readonly<Record<string, readonly string[]>>>> = {
  "group 1.1": { "1.1": ["business concept", "vision"] },
  "process 1.1.1": {
    "1.1.1": ["business environment"], "1.1.1.3": ["competitor"], "1.1.1.4": ["business environment"], "1.1.1.5": ["business environment"],
    "1.1.1.6": ["business environment"], "1.1.1.7": ["business environment"], "1.1.1.9": ["business environment"], "1.1.1.10": ["intellectual property"],
  },
  "process 1.1.2": { "1.1.2": ["market", "need"], "1.1.2.1": ["market"], "1.1.2.2": ["need"], "1.1.2.3": ["need"] },
  "process 1.1.3": {
    "1.1.3": ["business environment"], "1.1.3.1": ["business environment"], "1.1.3.2": ["business environment"], "1.1.3.3": ["metric"],
    "1.1.3.4": ["business environment"], "1.1.3.5": ["business environment"], "1.1.3.6": ["competence"],
  },
  "process 1.1.4": { "1.1.4": ["vision"], "1.1.4.1": ["vision"], "1.1.4.2": ["stakeholder"], "1.1.4.3": ["vision"] },
  "process 1.1.5": {
    "1.1.5": ["decision"], "1.1.5.1": ["decision"], "1.1.5.2": ["decision"], "1.1.5.3": ["decision"],
    "1.1.5.3.1": ["decision"], "1.1.5.3.2": ["decision"], "1.1.5.3.3": ["decision"], "1.1.5.3.4": ["decision"],
  },
};

const ontology = JSON.parse(readFileSync(`${ROOT}packages/naive/src/terms/ontology.json`, "utf8")) as OntologyMetamodel;
/** Every decision in force that names a person's message, as text. */
const decided = readdirSync(`${ROOT}docs/decisions`).filter((f) => /^EE-\d+\.json$/.test(f))
  .map((f) => JSON.parse(readFileSync(`${ROOT}docs/decisions/${f}`, "utf8")) as Decision["decisions"][number])
  .filter((d) => d.status === "in-force" && /cmsg_[0-9A-Za-z]+/.test(d.why ?? "")).map((d) => d.decision);
/** Whether a decision holds the hash of the noun's text as the ontology has it (EE-404). */
const admitted = (noun: string): boolean => {
  const n = ontology.nouns.find((x) => x.noun === noun);
  return n !== undefined && decided.some((d) => d.includes(textHash({ noun: n.noun, meaning: n.meaning, broader: (n.broader ?? []).join(", "), standard: n.standard })));
};

const objectsOf = (e: Element): readonly ElementObject[] => [valueOf(e.object) ?? [], (e.also === undefined ? undefined : valueOf(e.also)) ?? []].flat();
const slotsOf = (e: Element): readonly (readonly [string, unknown])[] => [
  ["verb.generic", e.verb.generic], ["verb.content", e.verb.content], ["object", e.object], ...(e.also === undefined ? [] : [["also", e.also] as const]), ...SLOTS.map((s) => [s, e[s]] as const),
];

/** The verbs that name no act; the noun behind one is the act ("conduct research" is research: the verbs page, B16). */
const LIGHT = ["conduct", "perform", "carry out"];
/** A hole or a task left open names who owes it: a person, or a record type nobody made. */
const OWED = /\b(?:a person owes|no record type holds) \S/;
const GROUP = "a process group's contract is computed from its processes and never written (B1)";
/** The reasons a rule gives: the slot stays open for good at this level, so nobody owes it. */
const byRule = (e: Element, slot: string): string | null =>
  e.level === 2 ? (slot === "purpose" ? null : GROUP)
  : slot === "controls" && e.level > 3 ? "the view names the controls of the process, not of its activities"
  : slot === "trigger" && e.level > 3 ? "the view names what starts the process, not what opens each activity"
  : slot === "mechanism" && e.level === 4 ? "an activity performs nothing; each task of its program names who performs it (B15)" : null;

const THINGS = new Set(["record", "ref", "role", "by", "decision", "computed", "request"]);
const PLACES = new Set(["writer", "from", "raised_by", "to", "source"]);
const ids = new Set(pcfElements.map((e) => e.id));
const isElement = (v: unknown): boolean => typeof v === "string" && ids.has(v);
/** Every place a value names a thing by something that is neither an import nor an owed name. */
const strings = (v: unknown, at: string): string[] => {
  if (Array.isArray(v)) return v.flatMap((x, i) => strings(x, `${at}.${i}`));
  if (isProposed(v) || isVerified(v)) return strings(v.value, at);
  if (typeof v !== "object" || v === null) return [];
  return Object.entries(v).flatMap(([k, x]) => {
    const here = `${at}.${k}`;
    if (k === "head") return [];
    // A part's name is the template's word ("role", "decision"), never the name of a thing.
    if (k === "parts") return Object.entries(x as object).flatMap(([part, y]) => strings(y, `${here}.${part}`));
    if (THINGS.has(k)) return isRecordRef(x) || isComputationRef(x) ? [] : [here];
    if (k === "of") return isRecordRef(x) || isElement(x) ? [] : [here];
    if (PLACES.has(k)) return isElement(x) || x === "APQC definition" ? [] : [here];
    return strings(x, here);
  });
};

const moduleOf = (id: string): string => readFileSync(`${ROOT}packages/naive/src/functions/strategy/${elementFile(id, (i) => APQC_NAME[i] ?? "")}`, "utf8");

for (const [group, nouns] of Object.entries(NOUNS)) {
  for (const [id, wanted] of Object.entries(nouns)) {
    test(`${group}: ${id} acts on ${wanted.join(" and ")}, each an admitted noun with every part of its template filled`, () => {
      const e = elementOf(id);
      const objects = objectsOf(e);
      assert.deepEqual(objects.map((o) => o.head.noun), wanted);
      for (const o of objects) {
        assert.ok(HEAD_NOUNS.includes(o.head), `${o.head.noun} is not a template of the catalog`);
        assert.ok(admitted(o.head.noun), `no decision admits ${o.head.noun}`);
        assert.ok(o.subject.words.trim().length > 0);
        // A part that does not apply says none; a part whose carrier nobody made is an owed name, never none.
        for (const [part, slot] of Object.entries(o.parts)) for (const p of [valueOf(slot) ?? []].flat()) if ("none" in p) assert.doesNotMatch(p.none, /no record type|not built|\bowe/, `${part} is owed, not none`);
      }
      assert.deepEqual(rewriteProblems(e), []);
    });

    test(`${group}: ${id} has a verb that names the act, and prints the name and definition in the comment above it`, () => {
      const e = elementOf(id);
      const verb = valueOf(e.verb.content);
      assert.ok(valueOf(e.verb.generic) !== undefined, "the generic verb is a hole");
      assert.ok(verb !== undefined && !LIGHT.includes(verb), `${verb} names no act`);
      const lines = oursComment(e);
      assert.equal(lines.length, 2, "the element prints no name and no definition");
      assert.ok(moduleOf(id).includes(`${lines.join("\n")}\nexport const e${id.replaceAll(".", "_")}: Element = {`), "the comment above it is not what its slots print; run node packages/naive/importers/generate-pcf-elements.ts");
    });

    test(`${group}: ${id} has a suggestion in each slot, or a hole that says who owes it, and names nothing by a string`, () => {
      const e = elementOf(id);
      for (const [slot, v] of slotsOf(e)) {
        assert.ok(isHole(v) || isProposed(v) || isVerified(v), `${slot} is written as decided`);
        assert.deepEqual(strings(v, slot), []);
      }
      for (const slot of ["outputs", "inputs", "controls", "mechanism", "trigger", "purpose"] as const) {
        const v = e[slot];
        if (!isHole(v) || v.reason === byRule(e, slot)) continue;
        assert.match(v.reason, OWED, `${slot} is open and does not say who owes it`);
      }
    });
  }

  test(`${group}: no two of its elements print one name`, () => {
    const process = group.split(" ")[1]!;
    const names = pcfElements.filter((e) => e.id === process || (process !== "1.1" && e.id.startsWith(`${process}.`))).map(ourName);
    assert.ok(names.every((n) => n !== undefined), "an element has no name yet");
    assert.equal(new Set(names).size, names.length, names.join("; "));
  });
}

test("group 1.1: all 35 elements of the process group are rewritten", () => {
  const all = pcfElements.filter((e) => e.id === "1.1" || e.id.startsWith("1.1."));
  assert.equal(all.length, 35);
  assert.deepEqual(all.filter(notRewritten).map((e) => e.id), []);
});

test("group 1.1: an element whose name joins two nouns prints both, the first gives the name, and a part left out of the second is a problem", () => {
  assert.ok(HEAD_NOUNS.some((t) => t.noun === "market"), "market has no template");
  const parts = { end_state: { record: Vision }, horizon: { record: Vision }, grounds: { none: "the test gives none" }, progress: { none: "the test gives none" }, settled_by: { none: "the test gives none" } };
  const second: ElementObject = { head: VisionTemplate, subject: { of: BUSINESS, words: "the business" }, parts };
  const e: Element = { ...e5_1_1, also: [second] };
  assert.equal(ourName(e), ourName(e5_1_1));
  const text = ourDefinition(e) ?? "";
  assert.ok(text.includes(" Its other object is the vision of the business, so that anyone who chooses for the business"), text);
  assert.ok(text.includes("What it means to become is stated by the vision record."), text);
  assert.deepEqual(rewriteProblems(e), []);
  const { horizon: _gone, ...fewer } = parts;
  void _gone;
  assert.match(rewriteProblems({ ...e5_1_1, also: [{ ...second, parts: fewer }] }).join("\n"), /5\.1\.1: EL-5: .*vision.*horizon/);
});

/** An element with the inputs and outputs it suggests read as settled, so the program check reads them. */
const asSettled = (e: Element): Element => ({ ...e, inputs: valueOf(e.inputs) ?? e.inputs, outputs: valueOf(e.outputs) ?? e.outputs });
/** The part of a program that is written: no unwritten activity, no task hole, and no write carried from the old workflow. */
const written = (p: Program, only?: string): Program => ({
  element: p.element, id: p.id, ...(only === undefined && p.inputs ? { inputs: p.inputs } : {}),
  activities: Object.fromEntries(Object.entries(p.activities).filter(([id, a]) => a.entry !== unwritten && (only === undefined || id === only))
    .map(([id, a]) => [id, { ...a, tasks: Object.fromEntries(Object.entries(a.tasks).filter(([, t]) => t.kind !== "hole")) }])),
});
/** What a program cannot read or write yet: a name with no record type, and the people record, which only the profiles of 1.1.4.2 would read. */
const waits = (e: Element): readonly string[] => [
  ...[...(valueOf(e.inputs) ?? []), ...(valueOf(e.outputs) ?? [])].flatMap((x) => isOwed(x.record) ? [x.record.id] : []), ...(e.id === "1.1.4" ? ["people"] : []),
];
const disagreements = (p: Program, e: Element, only?: string): string[] => {
  // The check reads nothing where a slot is open, so an open one would agree with anything.
  assert.ok(!isHole(e.inputs) && !isHole(e.outputs), `${e.id} has no inputs or no outputs to hold its program to`);
  return contractProblems(written(p, only), asSettled(e), typeOf).filter((why) => !waits(e).some((id) => why.includes(`declares the stored output ${id},`) || why.includes(`declares the input ${id},`)));
};
const recordIds = (slot: Element["inputs"] | Element["outputs"]): readonly string[] => (valueOf(slot) ?? []).map((x) => x.record.id);

/** The programs of this build: the activities a record exists for, and the record types the process's contract names. */
const PROGRAMS: readonly { readonly id: string, readonly activities: readonly string[], readonly inputs: readonly string[], readonly outputs: readonly string[] }[] = [
  { id: "1.1.4", activities: ["1.1.4.1", "1.1.4.3"], inputs: ["validation-problem", "constraints", "goal", "people"], outputs: ["vision", "request"] },
  { id: "1.1.5", activities: ["1.1.5.1", "1.1.5.2", "1.1.5.3"], inputs: ["goal", "constraints", "ownership", "exit", "money-summary", "competitor"], outputs: ["corporate-transaction", "request"] },
];

for (const { id, activities, inputs, outputs } of PROGRAMS) {
  const group = `process ${id}`;

  test(`${group}: its program is written, and an activity or a task left open names the record type it waits on`, () => {
    const p = programOf(id);
    for (const a of activities) assert.ok(p.activities[a] !== undefined && p.activities[a].entry !== unwritten && Object.values(p.activities[a].tasks).some((t) => t.kind !== "hole"), `${a} is not written`);
    for (const [a, act] of Object.entries(p.activities)) {
      assert.ok(Object.keys(act.tasks).length > 0, `${a} holds no task`);
      for (const [t, x] of Object.entries(act.tasks)) if (x.kind === "hole") assert.match(x.reason, OWED, `${t} is open and does not say what it waits on`);
    }
  });

  test(`${group}: its element names the record types of its contract, and the program agrees with it both ways`, () => {
    const p = programOf(id), e = elementOf(id);
    assert.deepEqual(inputs.filter((i) => !recordIds(e.inputs).includes(i)), []);
    assert.deepEqual(outputs.filter((o) => !recordIds(e.outputs).includes(o)), []);
    assert.deepEqual(disagreements(p, e), []);
    // It carries no write from the workflow it replaced that its contract does not name.
    assert.deepEqual((p.writes ?? []).map((w) => w.id).filter((w) => !recordIds(e.outputs).includes(w)), []);
  });

  test(`${group}: each written activity agrees with its element both ways`, () => {
    const p = programOf(id), ran = Object.keys(written(p).activities);
    assert.deepEqual(activities.filter((a) => !ran.includes(a)), []);
    for (const a of ran) assert.deepEqual(disagreements(p, elementOf(a), a), []);
  });

  test(`${group}: with it written, no action passes the cap, no writers lack an order and no program starts itself again`, async () => {
    const p = programOf(id);
    assert.ok(Object.keys(written(p).activities).length > 0, "the program is not written");
    const setting = await runPromise(readFanOut());
    assert.deepEqual([...triggerCycles(allPrograms, typeOf).map((c) => c.join(" starts ")), ...unionProblems(allPrograms, typeOf), ...controlProblems(asWritten(allPrograms, typeOf), setting)], []);
  });
}

type Records = Readonly<Record<string, readonly Record<string, unknown>[]>>;
/** An activity's exit check over records, each judge task of the program having given its first answer for every record it judges. */
const exitOf = (p: Program, activity: string, records: Records) => {
  const facts: Facts = {
    today: "2026-12-22", met: new Set(),
    records: new Map(Object.entries(records).map(([t, rs]) => [t, rs.map((value) => ({ id: String(value.id ?? t.split("/").at(-1)), value }))])),
    verdicts: new Map(Object.values(p.activities).flatMap((a) => Object.entries(a.tasks)).flatMap(([t, x]) => x.kind === "judge"
      ? [[t, new Map((records[x.judges] ?? []).map((r) => [String(r.id ?? x.judges.split("/").at(-1)), x.answers[0]]))] as const] : [])),
  };
  return p.activities[activity]!.exit.check(facts);
};

test("process 1.1.4: 1.1.4.1 is met only when the vision the founder accepted states the end and the date it is meant for", () => {
  const vision = { statement: "Every apartment potter has a kiln", end_state: "A kiln within a walk of every apartment potter in Austin", horizon: 2030 };
  const exit = (rs: readonly Record<string, unknown>[]) => exitOf(programOf("1.1.4"), "1.1.4.1", { "strategy/vision": rs });
  assert.equal(exit([vision]).ok, true);
  assert.equal(exit([]).ok, false);
  assert.equal(exit([{ ...vision, end_state: undefined }]).ok, false);
  assert.equal(exit([{ ...vision, horizon: undefined }]).ok, false);
});

test("process 1.1.4: 1.1.4.3 is met only when it asked Marketing and Sales for the message and External Relationships for the stakeholder update", () => {
  const ask = (wants: string, from = "1.1.4.3") => ({ id: `tell-${wants}`, wants, about: "Say the accepted vision", from, basis: ["strategy/vision"], raised: "2026-12-22", status: "requested" });
  const vision = { statement: "Every apartment potter has a kiln", end_state: "A kiln within a walk of every apartment potter in Austin", horizon: 2030 };
  const exit = (rs: readonly Record<string, unknown>[]) => exitOf(programOf("1.1.4"), "1.1.4.3", { "strategy/vision": [vision], "operations/requests": rs });
  assert.equal(exit([ask("marketing-message"), ask("stakeholder-update")]).ok, true);
  assert.equal(exit([ask("marketing-message")]).ok, false);
  assert.equal(exit([ask("stakeholder-update")]).ok, false);
  assert.equal(exit([ask("marketing-message", "1.2.1"), ask("stakeholder-update", "1.2.9")]).ok, false, "another element's requests are not its own");
});

const DEALS = "strategy/corporate-transactions";
const deal = {
  id: "sell-studio", status: "proposed", name: "Sell the studio", kind: "divestiture", side: "seller", structure: "asset-purchase", target: "The studio and its two kilns",
  diligence: [{ area: "financial", question: "Does the studio pay for itself?", finding: "It lost money in each of the last three years", cleared: true }], conditions: ["The landlord agrees to the new lease"],
};

test("process 1.1.5: 1.1.5.2 is met only when every candidate deal has diligence, each question with what the answer showed", () => {
  const exit = (over: Record<string, unknown>) => exitOf(programOf("1.1.5"), "1.1.5.2", { [DEALS]: [{ ...deal, ...over }] });
  assert.equal(exit({}).ok, true);
  assert.equal(exit({ diligence: [] }).ok, false);
  assert.equal(exit({ diligence: [{ area: "legal", question: "Who holds the lease?" }] }).ok, false);
});

test("process 1.1.5: 1.1.5.3 is met only when a person has settled every candidate, and a deal that goes ahead has asked Finance for the ownership record", () => {
  const ask = { id: "carry-out-sell-studio", wants: "ownership", about: "Record the sale of the studio", from: "1.1.5.3", basis: [`${DEALS}/sell-studio`], raised: "2026-12-22", status: "requested" };
  const exit = (status: string, requests: readonly Record<string, unknown>[]) => exitOf(programOf("1.1.5"), "1.1.5.3", { [DEALS]: [{ ...deal, status }], "operations/requests": requests });
  assert.equal(exit("proposed", []).ok, false, "nobody has decided");
  assert.equal(exit("cancelled", []).ok, true, "a decision to pursue none is a decision");
  assert.equal(exit("active", []).ok, false, "nobody was asked to carry the deal out");
  assert.equal(exit("active", [ask]).ok, true);
  assert.equal(exit("active", [{ ...ask, basis: [`${DEALS}/other`] }]).ok, false, "the request is about another deal");
});

test("process 1.1.5: only a person puts a deal in force", () => {
  const tasks = Object.values(programOf("1.1.5").activities).flatMap((a) => Object.values(a.tasks));
  assert.ok(tasks.some((t) => t.kind === "person" && t.writes === DEALS && typeof t.confirm === "object" && t.confirm.status === "active"), "no task asks a person");
  assert.ok(!tasks.some((t) => t.kind === "compute" && t.writes === DEALS), "code settles a deal");
  for (const t of tasks) if (t.kind === "generate" && t.writes === DEALS && t.owns) assert.ok(!t.owns.includes("status"), `${t.title} lets a model settle a deal`);
});
