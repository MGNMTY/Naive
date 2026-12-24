// Tests Strategy's first process group, 1.1 Define the business concept and long-term vision, in the agreed element shape
// (EE-483) and its written programs (B15). Each rewritten element prints the name and definition pinned here, a slot is a
// hole only where it is listed, every value of ours is a suggestion until a person confirms it, and each written program
// agrees with its element both ways. The element's slots are suggestions, which the program check skips, so this test
// reads each suggestion's value first. What the programs' exit checks refuse, and where a run writes, is asserted on
// records and on an in-memory business.
import { nestedPath } from "../../importers/element-folder.ts";
import { APQC_NAME } from "../functions/metamodel/apqc-names.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { Effect, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { MemoryFs, VentureFs } from "../core/effect/fs.ts";
import { ModelFake } from "../core/effect/model.ts";
import { useRouter, type RouterArgs } from "../core/effect/router-port.ts";
import { process as programFor, unwritten as unwrittenGuard, type Facts, type Program } from "../engine/program/program.ts";
import { programLayer, runProgram } from "../engine/program/run.ts";
import { SourceReaderFake } from "../engine/program/sources.ts";
import { contractProblems, typeOfPlace } from "./check-programs.ts";
import { isRecordRef } from "../records/record-type.ts";
import { routes } from "../records/routes/routes.ts";
import { isHole, isProposed, isVerified, SLOTS, type Element } from "../functions/metamodel/element.ts";
import { OUR_DEFINITIONS } from "../functions/metamodel/our-definitions.ts";
import { OURS, ourDefinition, ourName, valueOf } from "../functions/metamodel/prose.ts";
import { rewriteProblems } from "../functions/metamodel/rewritten.ts";
import { elements } from "../functions/strategy/elements.ts";
import { program as p111 } from "../functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/program.ts";
import { program as p112 } from "../functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.2-survey-market-and-determine-customer-needs-and-wants/program.ts";
import { program as p113 } from "../functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.3-assess-the-internal-environment/program.ts";

const ROOT = fileURLToPath(new URL("../../../..", import.meta.url));
const group = elements.filter((e) => e.id === "1.1" || e.id.startsWith("1.1."));
const elementOf = (id: string): Element => {
  const e = group.find((x) => x.id === id);
  assert.ok(e, `no element ${id}`);
  return e;
};
const table = routes();
const typeOf = (place: string) => typeOfPlace(table, place);

const COMPETITOR = "so that the business sees whom its customers could choose in its place, and why they would. The customers both serve are stated by the icp record. What it offers them is stated by the competitor record that activity 1.1.1.1 writes. What it does and does not do beside the product is stated by the competitor record that activity 1.1.1.2 writes. What it is likely to do next is stated by the competitor record.";
const REWRITTEN: Readonly<Record<string, { readonly name: string, readonly definition: string }>> = {
  "1.1.1.1": {
    name: "Identify each competitor of the business",
    definition: `Identify each competitor of the business, ${COMPETITOR} It reads the validation problem and icp records. It writes the competitor and research synthesis records.`,
  },
  "1.1.1.2": {
    name: "Analyze each competitor of the business",
    definition: `Analyze each competitor of the business, ${COMPETITOR} It reads the competitor, product and industry anatomy records. It writes the competitor and industry anatomy records.`,
  },
  "1.1.1.8": {
    name: "Assess each technology open to the business",
    definition: "Assess each technology open to the business, so that the business keeps meeting its customers' need in the way that serves them best, and sees a better way coming. The need it meets is stated by the validation problem record. How the product meets that need today is stated by the product record. How fast it changes is stated by the industry anatomy record that activity 1.1.1.8 writes. What could replace it is stated by the industry anatomy record that activity 1.1.1.8 writes. It reads the competitor and industry anatomy records. It writes the industry anatomy record.",
  },
};

test("each rewritten element prints its pinned name and definition, and the comment above it and the file of definitions hold them", () => {
  for (const [id, { name, definition }] of Object.entries(REWRITTEN)) {
    const e = elementOf(id);
    assert.equal(ourName(e), name);
    assert.equal(ourDefinition(e), definition);
    assert.deepEqual(rewriteProblems(e), []);
    assert.deepEqual(OUR_DEFINITIONS[id], { name, definition });
    assert.ok(readFileSync(`${ROOT}packages/naive/src/functions/strategy/${nestedPath(id, (i) => APQC_NAME[i] ?? "")}/element.ts`, "utf8").includes(`${OURS}name: ${JSON.stringify(name)}\n${OURS}definition: ${JSON.stringify(definition)}\nexport const e${id.replaceAll(".", "_")}: Element = {`), `the comment above ${id}`);
  }
});

const ACTIVITY = ["controls", "mechanism", "trigger", "conditions", "arrows"];
/** Every slot of 1.1 that may still be a hole. A slot filled later passes; a hole that is not listed fails. */
const OPEN: Readonly<Record<string, readonly string[]>> = {
  "1.1": ["object", "outputs", "inputs", "controls", "mechanism", "trigger", "conditions", "arrows"],
  "1.1.1": ["object", "conditions", "purpose"],
  "1.1.1.1": ACTIVITY,
  "1.1.1.2": ACTIVITY,
  "1.1.1.3": ["object", "purpose", ...ACTIVITY],
  "1.1.1.4": ["object", ...ACTIVITY],
  "1.1.1.5": ["object", "purpose", ...ACTIVITY],
  "1.1.1.6": ["object", ...ACTIVITY],
  "1.1.1.7": ["object", "inputs", "purpose", ...ACTIVITY],
  "1.1.1.8": ["purpose", ...ACTIVITY],
  "1.1.1.9": ["object", "inputs", "purpose", ...ACTIVITY],
  "1.1.1.10": ["object", "purpose", ...ACTIVITY],
  "1.1.2": ["object", "conditions"],
  "1.1.2.1": ["verb.generic", "object", ...ACTIVITY],
  "1.1.2.2": ["object", "purpose", ...ACTIVITY],
  "1.1.2.3": ["object", ...ACTIVITY],
  "1.1.3": ["object", "conditions"],
  "1.1.3.1": ["object", "purpose", ...ACTIVITY],
  "1.1.3.2": ["object", "purpose", ...ACTIVITY],
  "1.1.3.3": ["object", "inputs", "purpose", ...ACTIVITY],
  "1.1.3.4": ["object", "outputs", ...ACTIVITY],
  "1.1.3.5": ["object", "outputs", "purpose", ...ACTIVITY],
  "1.1.3.6": ["object", ...ACTIVITY],
  "1.1.4": ["object", "conditions", "purpose"],
  "1.1.4.1": ["object", "inputs", ...ACTIVITY],
  "1.1.4.2": ["object", "inputs", "purpose", ...ACTIVITY],
  "1.1.4.3": ["object", "inputs", ...ACTIVITY],
  "1.1.5": ["object", "conditions", "purpose", "arrows"],
  "1.1.5.1": ["object", "outputs", "inputs", ...ACTIVITY],
  "1.1.5.2": ["object", "outputs", "inputs", ...ACTIVITY],
  "1.1.5.3": ["object", "inputs", "purpose", ...ACTIVITY],
  "1.1.5.3.1": ["object", "outputs", "inputs", "purpose", ...ACTIVITY],
  "1.1.5.3.2": ["object", "outputs", "inputs", ...ACTIVITY],
  "1.1.5.3.3": ["object", "outputs", "inputs", ...ACTIVITY],
  "1.1.5.3.4": ["object", "outputs", "inputs", ...ACTIVITY],
};
const slotsOf = (e: Element): [string, unknown][] => [
  ["verb.generic", e.verb.generic], ["verb.content", e.verb.content], ["object", e.object], ...SLOTS.map((s): [string, unknown] => [s, e[s]]),
];

test("every element of 1.1 is here, and a slot is a hole only where it is listed", () => {
  assert.deepEqual(group.map((e) => e.id).toSorted(), Object.keys(OPEN).toSorted());
  for (const e of group) {
    const open = slotsOf(e).filter(([, v]) => isHole(v)).map(([s]) => s);
    assert.deepEqual(open.filter((s) => !OPEN[e.id]!.includes(s)), [], `${e.id} leaves a slot open that is not listed`);
  }
});

test("an object, an output or an input left open says what it waits on", () => {
  for (const e of group) for (const s of ["object", "outputs", "inputs"] as const) {
    const v = e[s];
    if (isHole(v)) assert.notEqual(v.reason, "not derived yet", `${e.id} ${s}`);
  }
});

test("every value of ours is a suggestion until a person or a proof confirms it, and every thing it names is imported or owed", () => {
  const refs = (v: unknown): unknown[] => Array.isArray(v) ? v.flatMap(refs) : typeof v === "object" && v !== null
    ? Object.entries(v).flatMap(([k, x]) => ["record", "ref", "role", "by"].includes(k) ? [x] : refs(x)) : [];
  let named = 0;
  for (const e of group) for (const [s, v] of slotsOf(e)) {
    assert.ok(isHole(v) || isProposed(v) || isVerified(v), `${e.id} ${s} is written as decided`);
    for (const r of refs(valueOf(v))) { named++; assert.ok(isRecordRef(r) || (typeof r === "object" && r !== null && "reads" in r), `${e.id} ${s} names a thing by a string`); }
  }
  assert.ok(named > 100, `${named} things named`);
});

/** An element with the inputs and outputs it suggests read as settled, so the program check reads them. */
const asSettled = (e: Element): Element => ({ ...e, inputs: valueOf(e.inputs) ?? e.inputs, outputs: valueOf(e.outputs) ?? e.outputs });
/** The part of a program that is written: no unwritten activity, no task hole, and no write carried from the old workflow. */
const written = (p: Program, only?: string): Program => ({
  element: p.element, id: p.id, ...(only === undefined && p.inputs ? { inputs: p.inputs } : {}),
  activities: Object.fromEntries(Object.entries(p.activities).filter(([id, a]) => a.entry !== unwrittenGuard && (only === undefined || id === only))
    .map(([id, a]) => [id, { ...a, tasks: Object.fromEntries(Object.entries(a.tasks).filter(([, t]) => t.kind !== "hole")) }])),
});
const writtenActivities = (p: Program) => Object.keys(written(p).activities);
/** What an element states that no task writes or reads yet, each with why in the program or the report. Anything else fails. */
const NOT_YET: Readonly<Record<string, readonly string[]>> = {
  "1.1.1": ["the stored output market-analysis", "the input stakeholder-profile", "the input competitor-signals"],
  "1.1.1.4": ["the stored output market-analysis"],
  "1.1.2": ["the stored output validation-feedback", "the stored output validation-pricing", "the stored output validation-solution", "the input stakeholder-profile"],
  "1.1.2.1": ["the stored output validation-interview", "the stored output validation-feedback", "the stored output validation-pricing", "the stored output validation-solution"],
};
const disagreements = (p: Program, e: Element, only?: string): string[] => {
  // The check reads nothing where a slot is open, so an open one would agree with anything.
  assert.ok(!isHole(e.inputs) && !isHole(e.outputs), `${e.id} has no inputs or no outputs to hold its program to`);
  return contractProblems(written(p, only), asSettled(e), typeOf).filter((why) => !(NOT_YET[only ?? p.id] ?? []).some((x) => why.includes(`declares ${x},`)));
};

test("each written program agrees with its element both ways: what it reads and writes is named, and what the element states is read and written", () => {
  assert.deepEqual([p111, p112, p113].map((p) => writtenActivities(p).length), [7, 3, 4]);
  for (const p of [p111, p112, p113]) assert.deepEqual(disagreements(p, elementOf(p.id)), []);
});

test("each written activity agrees with its element both ways", () => {
  for (const p of [p111, p112, p113]) for (const id of writtenActivities(p)) {
    const e = elementOf(id);
    // 1.1.3.4 reads and judges, and the view names no record it writes.
    assert.deepEqual(disagreements(p, id === "1.1.3.4" ? { ...e, outputs: [] } : e, id), []);
  }
});

test("an output or an input taken from an element, or one no task uses put into it, is a disagreement", () => {
  const e = asSettled(elementOf("1.1.3"));
  const outputs = valueOf(e.outputs) ?? [], inputs = valueOf(e.inputs) ?? [];
  assert.match(disagreements(p113, { ...e, outputs: outputs.filter((o) => o.record.id !== "swot") }).join("\n"), /writes swot/);
  assert.match(disagreements(p113, { ...e, inputs: inputs.filter((i) => i.record.id !== "connection") }).join("\n"), /reads connection/);
  const icp = (valueOf(elementOf("1.1.1").inputs) ?? []).find((i) => i.record.id === "icp");
  assert.ok(icp);
  assert.match(disagreements(p113, { ...e, inputs: [...inputs, icp] }).join("\n"), /declares the input icp/);
});

const facts = (records: Record<string, readonly Record<string, unknown>[]>): Facts => ({
  today: "2026-12-21", met: new Set(), verdicts: new Map(),
  records: new Map(Object.entries(records).map(([t, rs]) => [t, rs.map((value) => ({ id: String(value.id ?? t.split("/").at(-1)), value }))])),
});
const exitOf = (p: Program, id: string, records: Record<string, readonly Record<string, unknown>[]>) => p.activities[id]!.exit.check(facts(records));

const consent = { given: true, at: "2026-12-10T09:00:00Z", method: "written" };
const registered = { id: "kiln-hire", status: "registered", registered_at: "2026-12-05T09:00:00Z", registered_by: "maya", thesis: { statement: "Apartment potters pay for kiln time" } };
const research = { "validation/plan": [{ venture: "kiln", assumptions: [{ id: "pays" }] }], "validation/interviews": [{ id: "r-01", consent }] };

test("1.1.2.1 is met only when each pre-registration was registered by a person before its first result, and each interview had consent", () => {
  const exit = (over: Record<string, readonly Record<string, unknown>[]>) => exitOf(p112, "1.1.2.1", { ...research, "strategy/pre-registration": [registered], ...over });
  assert.equal(exit({}).ok, true);
  assert.equal(exit({ "strategy/pre-registration": [{ ...registered, results: [{ at: "2026-12-11T09:00:00Z" }] }] }).ok, true);
  assert.match(exit({ "strategy/pre-registration": [{ ...registered, results: [{ at: "2026-12-04T09:00:00Z" }] }] }).why, /kiln-hire: 1 result not dated after/);
  assert.match(exit({ "strategy/pre-registration": [{ id: "kiln-hire", status: "draft" }] }).why, /kiln-hire: not registered by a person/);
  assert.equal(exit({ "strategy/pre-registration": [registered, { id: "old", status: "withdrawn" }] }).ok, true);
  assert.match(exit({ "validation/interviews": [{ id: "r-01", consent: { ...consent, given: false } }] }).why, /r-01: no consent/);
  assert.equal(exit({ "validation/interviews": [] }).ok, false);
  assert.equal(exit({ "validation/plan": [{ venture: "kiln", assumptions: [] }] }).ok, false);
});

test("1.1.2.2 is met only when the problem record holds a need and every interview is coded to needs it holds", () => {
  const problem = { statement: "Apartment potters have no kiln", forms: [{ id: "no-kiln" }] };
  const exit = (forms: readonly unknown[], problems?: readonly unknown[]) =>
    exitOf(p112, "1.1.2.2", { "strategy/problem": [{ ...problem, forms }], "validation/interviews": [{ id: "r-01", consent, ...(problems ? { problems } : {}) }] });
  assert.equal(exit(problem.forms, [{ problem: "no-kiln", raised: "unprompted" }]).ok, true);
  assert.equal(exit(problem.forms, []).ok, true);
  assert.equal(exit([], []).ok, false);
  assert.match(exit(problem.forms).why, /r-01 is not coded/);
  assert.match(exit(problem.forms, [{ problem: "too-dear", raised: "prompted" }]).why, /r-01 is coded to too-dear/);
});

test("1.1.2.3 is met only by an approved synthesis whose every finding cites an interview or feedback entry that exists", () => {
  const synthesis = { id: "kiln-needs", status: "approved", findings: [{ id: "f1", supported_by: ["r-01"] }, { id: "f2", supported_by: ["validation/feedback/t-01"] }] };
  const exit = (over: Record<string, unknown>, others: readonly Record<string, unknown>[] = []) =>
    exitOf(p112, "1.1.2.3", { "validation/research-syntheses": [{ ...synthesis, ...over }, ...others], "validation/interviews": [{ id: "r-01" }], "validation/feedback": [{ id: "t-01" }] });
  assert.equal(exit({}).ok, true);
  assert.match(exit({ status: "in-review" }).why, /kiln-needs is not approved/);
  assert.match(exit({ findings: [{ id: "f1", supported_by: ["r-09"] }] }).why, /finding f1 cites no interview or feedback entry that exists/);
  assert.match(exit({ findings: [{ id: "f1" }] }).why, /finding f1/);
  assert.equal(exitOf(p112, "1.1.2.3", { "validation/research-syntheses": [{ id: "competitors-none-found", status: "approved" }] }).ok, false, "1.1.1.1's record of an empty search is no synthesis of the research");
});

test("1.1.3 accepts a limit only with its reason, and a strength or weakness only when it cites a record that exists", () => {
  const limits = (must_not: readonly unknown[]) => exitOf(p113, "1.1.3.1", { "strategy/constraints": [{ must_not }] });
  assert.equal(limits([{ id: "no-hires", statement: "Never hire this year", why: "No role is funded" }]).ok, true);
  assert.match(limits([{ id: "no-hires", statement: "Never hire this year" }]).why, /no-hires gives no reason/);
  assert.equal(limits([]).ok, false);
  const swot = (strengths: readonly unknown[], weaknesses: readonly unknown[]) =>
    exitOf(p113, "1.1.3.6", { "strategy/swot": [{ strengths, weaknesses }], "people/team-plan": [{ roles: [] }], product: [{ id: "kilnshare" }] });
  const point = (...evidence: string[]) => ({ item: "One person runs it all", evidence });
  assert.equal(swot([point("product/kilnshare")], [point("people/team-plan")]).ok, true);
  assert.match(swot([point("product/other")], [point("people/team-plan")]).why, /strengths: .* cites no record that exists/);
  assert.match(swot([point("product/kilnshare")], []).why, /names no weaknesses/);
});

const DIR = `${tmpdir()}/naive-check-programs-1-1-test`;
const FILES: Record<string, unknown> = {
  "people/team-plan": { roles: [] }, "strategy/goals/first": { id: "first" }, "product/kilnshare": { id: "kilnshare" },
  "strategy/constraints": { venture: "kiln", must_not: [{ id: "no-debt", statement: "Never borrow", why: "Maya means to own it" }] },
};
/** Runs the activities of 1.1.3 that need no judge, answering each task from `answers`, through a door that writes each record at its route. */
const run = async (answers: Record<string, unknown>) => {
  const calls: RouterArgs[] = [];
  useRouter((args: RouterArgs) => Effect.gen(function* () {
    calls.push(args);
    yield* (yield* VentureFs).writeText(`${DIR}/${args.route}.json`, JSON.stringify(args.input));
    return { ok: true };
  }));
  const p = programFor(p113.element, { maxTries: 1, activities: Object.fromEntries(["1.1.3.1", "1.1.3.2", "1.1.3.6"].map((id) => [id, p113.activities[id]!])) });
  const prompts = Object.values(p.activities).flatMap((a) => Object.entries(a.tasks).flatMap(([id, t]) => t.kind === "generate" ? [[id, t.prompt.text] as const] : []));
  const model = ModelFake((ask) => {
    const said = ask.messages[0]?.content ?? "";
    const id = prompts.find(([, text]) => said.startsWith(text))?.[0];
    return id !== undefined && id in answers ? { text: JSON.stringify(answers[id]), calls: [], usage: null, model: "fake" } : `no answer for ${said.slice(0, 40)}`;
  });
  const files = Object.fromEntries(Object.entries(FILES).map(([at, v]) => [`${DIR}/${at}.json`, JSON.stringify(v)]));
  const rt = ManagedRuntime.make(programLayer(p, DIR, { fs: MemoryFs(files), model }, layerMemory, SourceReaderFake({})));
  try { return { trace: await rt.runPromise(runProgram(p, DIR)), calls }; } finally { await rt.dispose(); }
};
const limit = (id: string) => ({ id, statement: `Never ${id}`, why: "One person runs it all", source: "people/team-plan" });
const kept = (FILES["strategy/constraints"] as { must_not: unknown[] }).must_not;
const answers = {
  "1.1.3.1.N1": [{ must_not: [...kept, limit("hire")] }],
  "1.1.3.2.N1": [{ must_not: [...kept, limit("hire"), limit("ship-abroad")] }],
  "1.1.3.6.N1": [{ strengths: [{ item: "It owns its kiln", evidence: ["product/kilnshare"] }], weaknesses: [{ item: "One person runs it all", evidence: ["people/team-plan"] }] }],
};

test("a run writes a record the business has one of at its own route, with no id asked of the model, and is done", async () => {
  const { trace, calls } = await run(answers);
  assert.equal(trace.outcome, "done", trace.why);
  assert.deepEqual(calls.map((c) => c.route), ["strategy/constraints", "strategy/constraints", "strategy/swot"]);
  assert.equal((calls[0]!.input as { venture?: string }).venture, "kiln", "the fields the task does not own stay as they were");
});

test("two drafts of a record the business has one of are refused, and nothing is written", async () => {
  const { trace, calls } = await run({ ...answers, "1.1.3.6.N1": [answers["1.1.3.6.N1"][0], answers["1.1.3.6.N1"][0]] });
  assert.equal(trace.waitsOn, "end-or-retry/1.1.3.6/1");
  assert.ok(!calls.some((c) => c.route === "strategy/swot"));
});
