// What eleven activities of this function have to write. Their specification is in the `what-it-writes.ts` of each one's
// folder, and what-the-activities-write-spec-test.ts holds that specification to itself.
//
// Real: the rules of each activity, the schemas, the program runner and the call for one record. Stood in for: the door,
// which here refuses what the schema refuses and keeps the rest as a file. No model and no person is asked by any of
// the eleven, so a stand-in for one that is asked fails the case. Every value is a test value.
//   node packages/naive/src/functions/risk-and-compliance/what-the-activities-write-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { ModelFake } from "../../core/effect/model.ts";
import { useRouter } from "../../core/effect/router-port.ts";
import { schemaOf } from "../../engine/generators/generate.ts";
import { placeOf } from "../../engine/program/acts.ts";
import { call, creatorsOf } from "../../engine/program/call.ts";
import type { Facts, Rec } from "../../engine/program/program.ts";
import { programLayer } from "../../engine/program/run.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { validateValue } from "../../records/validate.ts";
import { AuditFinding } from "../../records/types/audit-finding.record.ts";
import { Board } from "../../records/types/board.record.ts";
import { Control } from "../../records/types/control.record.ts";
import { ControlTest } from "../../records/types/control-test.record.ts";
import { CorrectiveAction } from "../../records/types/corrective-action.record.ts";
import { DecisionRecord } from "../../records/types/decision-record.record.ts";
import { Metric } from "../../records/types/metric.record.ts";
import { MetricReading } from "../../records/types/metric-reading.record.ts";
import { MoneySummary } from "../../records/types/money-summary.record.ts";
import { Obligation } from "../../records/types/obligation.record.ts";
import { Policy } from "../../records/types/policy.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { Risk } from "../../records/types/risk.record.ts";
import { elements } from "./elements.ts";
import { programs } from "./programs.ts";
import type { Outcome, WhatItWrites } from "./what-an-activity-writes.ts";
import { ALL, asked, board, cash, control, decision, done, duty, givenTo, late, metric, policy, reading, repair, risk, tested, TODAY, watched, type Held, type Row } from "./what-the-activities-write-values.ts";
import { tellTheRiskPolicy } from "./11.1-manage-enterprise-risk/11.1.1-establish-the-enterprise-risk-framework-and-policies/11.1.1.4-coordinate-the-sharing-of-risk-knowledge-across-the-organization/what-it-writes.ts";
import { putRiskBeforeTheBoard } from "./11.1-manage-enterprise-risk/11.1.1-establish-the-enterprise-risk-framework-and-policies/11.1.1.5-prepare-and-report-enterprise-risk-to-executive-management-and-board/what-it-writes.ts";
import { findLateTreatments } from "./11.1-manage-enterprise-risk/11.1.2-oversee-and-coordinate-enterprise-risk-management-activities/11.1.2.4-verify-business-unit-and-functional-risk-mitigation-plans-are-implemented/what-it-writes.ts";
import { findMissedReviews } from "./11.1-manage-enterprise-risk/11.1.2-oversee-and-coordinate-enterprise-risk-management-activities/11.1.2.5-ensure-risks-and-risk-mitigation-actions-are-monitored/what-it-writes.ts";
import { askEachFunctionForItsRisks } from "./11.1-manage-enterprise-risk/11.1.2-oversee-and-coordinate-enterprise-risk-management-activities/11.1.2.7-coordinate-business-unit-and-functional-risk-management-activities/what-it-writes.ts";
import { findRisksOutsideTheProcess } from "./11.1-manage-enterprise-risk/11.1.2-oversee-and-coordinate-enterprise-risk-management-activities/11.1.2.8-ensure-that-each-business-unit-function-follows-the-enterprise-risk-management-process/what-it-writes.ts";
import { findReportsThatNeverCame } from "./11.1-manage-enterprise-risk/11.1.2-oversee-and-coordinate-enterprise-risk-management-activities/11.1.2.9-ensure-that-each-business-unit-function-follows-the-enterprise-risk-reporting-process/what-it-writes.ts";
import { askWhenASignTurns } from "./11.1-manage-enterprise-risk/11.1.3-manage-business-unit-and-function-risk/11.1.3.5-monitor-risks/what-it-writes.ts";
import { readTheComplianceScorecard, DUTIES_MET, CONTROLS_WORKING } from "./11.2-manage-compliance/11.2.2-manage-regulatory-compliance/11.2.2.7-compile-and-communicate-compliance-scorecard-s/what-it-writes.ts";
import { askForWhatARepairNeeds, RESOURCES } from "./11.3-manage-remediation-efforts/11.3.3-identify-dedicate-resources/what-it-writes.ts";
import { shareTheLesson } from "./11.4-manage-business-resiliency/11.4.5-share-knowledge-of-specific-risks-across-other-parts-of-the-organization/what-it-writes.ts";

process.env["NAIVE_NOW"] = `${TODAY}T09:00:00Z`;

const wrongIn = (type: RecordHandle, value: unknown): string => validateValue(type.schema, value).stdout + validateValue(type.schema, value).stderr;
const fits = (type: RecordHandle, value: unknown): boolean => validateValue(type.schema, value).status === 0;
const factsOf = (held: Held, today = TODAY): Facts => ({
  today, met: new Set(), verdicts: new Map(),
  records: new Map(held.map(([type, rows]) => [placeOf(type), rows.map((value): Rec => ({ id: String(value["id"] ?? type.id), value }))])),
});
const run = (a: WhatItWrites, held: Held, today = TODAY): Promise<Outcome> => Effect.runPromise(a.work(factsOf(held, today)));
/** The records a business holds once these are written beside them, each type once. */
const beside = (held: Held, more: Held): Held => {
  const by = new Map<string, readonly [RecordHandle, readonly Row[]]>();
  for (const [t, rows] of [...held, ...more]) by.set(t.id, [t, [...(by.get(t.id)?.[1] ?? []), ...rows]]);
  return [...by.values()];
};
/** The type a written record is of: the one whose schema it fits, using only the fields the activity says it fills. */
const typeOf = (a: WhatItWrites, r: Rec): RecordHandle => {
  const said = a.writes.find((w) => fits(w.record, r.value) && Object.keys(r.value).every((k) => w.fields.includes(k)));
  assert.ok(said, `${r.id} is a record the activity says it writes, whole and with no other field: ${JSON.stringify(r.value)}`);
  return said.record;
};
/**
 * Every state a person may have moved a written record to, with its words changed by hand. A request is `answered` only when
 * it asks about a change after a hand-over (EE-654), so no other request is ever in that state. Every other state has to be a real one.
 */
const answered = (type: RecordHandle, value: Row): readonly Row[] => {
  const states = (schemaOf(type.id).properties["status"]?.enum ?? []) as readonly unknown[];
  const words = Object.fromEntries(["about", "title", "condition", "note"].filter((k) => k in value).map((k) => [k, "Changed by a person"]));
  const all = (states.length ? states : [undefined]).map((status) => ({ ...value, ...words, ...(status === undefined ? {} : { status }) }));
  const real = all.filter((row) => !(type.id === Request.id && "status" in row && row.status === "answered" && !fits(type, row)));
  for (const row of real) assert.ok(fits(type, row), `a person can leave a ${type.id} so: ${wrongIn(type, row)}`);
  return real;
};

/**
 * Runs the activity, and holds what it leaves to what is true of every run: each record it starts from is a real one, each
 * it writes fits its schema and has an id of its own, it says what it found and why it waits, and it never writes a record
 * a second time, whatever a person has made of the first since.
 */
const does = async (a: WhatItWrites, held: Held, today = TODAY): Promise<Outcome> => {
  for (const [type, rows] of held) for (const row of rows) assert.ok(fits(type, row), `the case starts from a real ${type.id}: ${wrongIn(type, row)}`);
  const out = await run(a, held, today);
  assert.ok(out.why.length > 5, "it says what it found");
  for (const w of out.waits) assert.ok(w.why.length > 15, `it says why it waits on ${w.type}`);
  assert.equal(new Set(out.records.map((r) => r.id)).size, out.records.length, "each record has an id of its own");
  for (const r of out.records) {
    assert.equal(r.value["id"], r.id);
    if (typeOf(a, r).id === Request.id) assert.ok(r.id.startsWith(`wants-${String(r.value["wants"])}-`), `${r.id} is named after the record wanted and what it is about`);
    for (const k of ["about", "title", "condition", "question", "note"]) if (k in r.value) assert.ok(String(r.value[k]).split(" ").length > 3, `${k} of ${r.id} is a sentence a person can read`);
  }
  const wrote: Held = out.records.map((r) => [typeOf(a, r), [r.value]] as const);
  assert.deepEqual((await run(a, beside(held, wrote), today)).records, [], "a second run on the same records writes nothing more");
  for (const [type, [value]] of wrote) for (const now of answered(type, value!)) {
    const again = (await run(a, beside(held, [...wrote.filter(([, [v]]) => v !== value), [type, [now]]]), today)).records;
    const over = again.filter((r) => r.id === now["id"] || typeOf(a, r).id === type.id);
    assert.deepEqual(over, [], `a run after a person moved ${String(now["id"])} to ${String(now["status"])} leaves it alone and writes no other`);
  }
  return out;
};

/** Words that each stand by themselves in a text: "8" is in "8 hours" and not in "18 hours" or "-8 hours". */
class Says { readonly words: readonly string[]; constructor(words: readonly string[]) { this.words = words; } }
const says = (...words: readonly string[]): Says => new Says(words);
const holds = (text: string, word: string): boolean => new RegExp(`(?<![\\w.-])${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?!\\w)`).test(text);
const wrongWith = (value: Row, shape: Row): readonly string[] => [
  ...Object.keys(value).filter((k) => !(k in shape)).map((k) => `${k} is not asked for`),
  ...Object.entries(shape).flatMap(([k, want]) => want instanceof Says
    ? want.words.filter((w) => !holds(String(value[k] ?? ""), w)).map((w) => `${k} does not say ${w}: ${String(value[k])}`)
    : JSON.stringify(value[k]) === JSON.stringify(want) ? [] : [`${k} is ${JSON.stringify(value[k])}, not ${JSON.stringify(want)}`]),
];
/** Holds the records to the shapes, one record for each shape and none beside them, every field named. A request is named after the record wanted and what it is about. The id of any other record is the builder's to choose. */
const leaves = (o: Outcome, shapes: readonly Row[]): void => {
  const left = [...o.records];
  for (const shape of shapes) {
    const at = left.findIndex((r) => !wrongWith(r.value, { id: r.id, ...shape }).length);
    assert.ok(at >= 0, `no record is ${JSON.stringify(shape)}. ${left.map((r) => `${r.id}: ${wrongWith(r.value, { id: r.id, ...shape }).join(", ")}`).join("; ") || "None is left"}`);
    left.splice(at, 1);
  }
  assert.deepEqual(left.map((r) => r.id), [], "it writes no other record");
};
const ids = (o: Outcome): readonly string[] => o.records.map((r) => r.id).toSorted();
const waitsOn = (o: Outcome): readonly string[] => o.waits.map((w) => w.type).toSorted();
const only = (o: Outcome): Row => { assert.equal(o.records.length, 1, JSON.stringify(o)); return o.records[0]!.value; };


for (const a of ALL) test(`${a.element} has to name what it writes in its element`, () => {
  const e = elements.find((x) => x.id === a.element);
  const out = JSON.stringify(e?.outputs);
  for (const w of a.writes) assert.ok(out.includes(`"id":"${w.record.id}"`), `${a.element} names ${w.record.id}`);
});

/** Every field of every record each activity has to leave in its business of `BUSINESSES`. */
const finding = (over: Row): Row => ({ status: "open", title: says(), grade: "minor-nonconformity", ...over });
const ask = (from: string, wants: string, subject: string, basis: readonly string[], ...about: readonly string[]): Row => ({ id: `wants-${wants}--${subject}`, wants, about: says(...about), from, basis, raised: TODAY, status: "requested" });
const WHOLE: readonly { readonly a: WhatItWrites; readonly left: readonly Row[] }[] = [
  { a: tellTheRiskPolicy, left: [ask("11.1.1.4", "training-record", "2027-04-01--policy--risk-policy", ["policy/risk-policy"], "Test risk policy", "Everybody who works here", "2027-04-01")] },
  { a: putRiskBeforeTheBoard, left: [ask("11.1.1.5", "board-meeting", "2027-04-01--board--board", ["risk/large", "risk/small", "risk/rare", "risk/new"], "4", "1")] },
  { a: findLateTreatments, left: [finding({ title: says("Test a"), criterion: "risk/a", condition: says("2027-05-19"), risk: "a", owner: "test-founder" }), finding({ title: says("Test b"), criterion: "risk/b", condition: says("2027-03-01"), risk: "b", owner: "test-other" }),
      ...["d", "e"].map((id) => finding({ title: says(`Test ${id}`), criterion: `risk/${id}`, condition: says("no day"), grade: "observation", risk: id, owner: "test-founder" }))] },
  { a: findMissedReviews, left: [finding({ title: says("Test a"), criterion: "risk/a", condition: says("2027-05-19"), risk: "a", owner: "test-founder" }), finding({ title: says("Test b"), criterion: "risk/b", condition: says("2027-02-01"), risk: "b", owner: "test-other" })] },
  { a: askEachFunctionForItsRisks, left: [ask("11.1.2.7", "risk", "2027-04-01--department--it", ["risk/a", "risk/b"], "2", "it"), ask("11.1.2.7", "risk", "2027-04-01--department--finance", ["risk/a"], "1", "finance")] },
  { a: findRisksOutsideTheProcess, left: [finding({ title: says("Test a"), criterion: "policy/risk-policy", condition: says("rests on"), risk: "a", owner: "test-founder" }), finding({ title: says("Test b"), criterion: "policy/risk-policy", condition: says("who judged"), risk: "b", owner: "test-other" }), finding({ criterion: "policy/risk-policy", condition: says("Question x?") })] },
  { a: findReportsThatNeverCame, left: [finding({ criterion: "request/wants-risk--2027-01-01--department--it", condition: says("2027-01-10") }), finding({ criterion: "request/wants-risk--2026-10-01--department--finance", condition: says("2026-12-01") }), ...["undated-1", "undated-2"].map((id) => finding({ criterion: `request/${id}`, condition: says(), grade: "observation" }))] },
  { a: askWhenASignTurns, left: [ask("11.1.3.5", "risk", "2027-05-01--risk--a", ["risk/a", "metric-reading/m-1"], "Test a", "Test m", "60", "2027-05-01", "50"), ask("11.1.3.5", "risk", "2027-05-01--risk--b", ["risk/b", "metric-reading/m-1"], "Test b", "Test m", "60", "2027-05-01", "50"), ask("11.1.3.5", "risk", "2027-05-02--risk--b", ["risk/b", "metric-reading/n-1"], "Test b", "Test n", "3", "2027-05-02", "7")] },
  { a: readTheComplianceScorecard, left: [{ metric: DUTIES_MET, as_of: TODAY, period_start: "2027-04-01", value: 33.3, unit: "percent", count: 3, definition_version: "2027-01-01", note: says("2") }, { metric: CONTROLS_WORKING, as_of: TODAY, period_start: "2027-04-01", value: 100, unit: "percent", count: 1, definition_version: "2027-02-01", note: says("2") }] },
  { a: askForWhatARepairNeeds, left: [["Test repair"], ["Test plan"], ["Test agreed"], ["Test second"]].map(([title]) => ({ question: says(title!, "8", "2027-06-01"), status: "open", decides: { record: "corrective-action" }, options: [...RESOURCES], due: "2027-06-01T00:00:00Z", note: says("42", "USD", "2027-05-01") })) },
  { a: shareTheLesson, left: [ask("11.4.5", "training-record", "corrective-action--repair", ["corrective-action/repair", "risk/a"], "it", "finance", "Test repair", "Nobody checked the copy"), ask("11.4.5", "training-record", "corrective-action--second", ["corrective-action/second", "risk/b"], "every function", "Test second", "The key was shared")] },
];
for (const { a, left } of WHOLE) test(`${a.element} has to fill every field of each record, and write no other`, async () => leaves(await does(a, givenTo(a)), left));

test("11.3.3 has to fill every field of what it asks for after a yes, for each repair by itself", async () => {
  const plans = [repair(), repair({ id: "second", title: "Test second" })];
  const put = (await does(askForWhatARepairNeeds, [[CorrectiveAction, plans]])).records.map((r) => r.value);
  const o = await does(askForWhatARepairNeeds, [[CorrectiveAction, plans], [DecisionRecord, put.map((q) => ({ ...q, status: "decided", answer: RESOURCES[0] }))]]);
  leaves(o, plans.flatMap((c) => {
    const basis = [`corrective-action/${String(c["id"])}`, `decision-record/${String(put.find((q) => holds(String(q["question"]), String(c["title"])))?.["id"])}`], title = String(c["title"]);
    return [ask("11.3.3", "budget", `corrective-action--${String(c["id"])}`, basis, title), ask("11.3.3", "people", `corrective-action--${String(c["id"])}`, basis, title, "8", "2027-06-01")];
  }));
});

/** Runs the program's own tasks for one activity on a business in a folder, through the real runner, and returns what reached the door. */
const throughTheProgram = async (a: WhatItWrites, given: Held, wanted: readonly (readonly [RecordHandle, string])[]): Promise<{ readonly tasks: number; readonly wrote: readonly Rec[]; readonly needs: readonly string[]; readonly refused: readonly string[] }> => {
  const dir = mkdtempSync(join(tmpdir(), "naive-writes-")), wrote: Rec[] = [], needs = new Set<string>(), refused: string[] = [];
  const put = (rel: string, v: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v)); };
  const fileOf = (type: RecordHandle, id: string): string => type.paths[0]!.replace("instance/**/", "").replace("*", id);
  put("venture.json", { id: "test", name: "Test" });
  for (const [type, rows] of given) for (const row of rows) put(fileOf(type, String(row["id"])), row);
  useRouter((x) => Effect.sync(() => {
    const id = x.route.split("/").at(-1) ?? "";
    // The runner's own request for a record type a task cannot do without, and not a record of the activity's.
    if (a.reads.some((t) => id === `wants-${t.id}`)) { needs.add(id.slice("wants-".length)); put(`${x.route}.json`, x.input); return { ok: true }; }
    const type = a.writes.map((w) => w.record).find((w) => fits(w, x.input) && fileOf(w, id).startsWith(x.route.replace(/\/[^/]*$/, "")));
    if (!type) { refused.push(x.route); return { ok: false, error: `${x.route} takes no such record` }; }
    wrote.push({ id, value: x.input as Row }); put(fileOf(type, id), x.input);
    return { ok: true };
  }));
  let tasks = 0;
  try {
    for (const type of a.writes.map((w) => w.record)) for (const c of creatorsOf(programs, type).filter((x) => x.task.startsWith(`${a.element}.`))) {
      tasks++;
      const rt = ManagedRuntime.make(programLayer(c.program, dir, { model: ModelFake(() => { throw new Error("no model is asked"); }) }, layerMemory));
      try { for (const [of, id] of wanted) if (of.id === type.id) await rt.runPromise(Effect.result(call(programs, dir, { record: type, about: id, by: a.element, task: c.task }))); }
      finally { await rt.dispose(); }
    }
  } finally { rmSync(dir, { recursive: true, force: true }); }
  return { tasks, wrote, needs: [...needs].toSorted(), refused };
};
for (const { a } of WHOLE) test(`${a.element} has to do it in its own program, and write there what its rules say`, async () => {
  const given = givenTo(a);
  const rules = (await run(a, given)).records, wanted = rules.map((r) => [typeOf(a, r), r.id] as const);
  const did = await throughTheProgram(a, given, wanted);
  assert.ok(did.tasks > 0, `a task of ${a.element} creates what it writes`);
  // A call keeps only the record it was made for, so a record more would be seen only in a whole run: each task is asked for all it makes.
  const tasks = a.writes.flatMap((w) => creatorsOf(programs, w.record)).flatMap((c) => Object.values(c.program.activities).flatMap((x) => Object.entries(x.tasks))
    .filter(([id]) => id === c.task && id.startsWith(`${a.element}.`)).map(([, x]) => x));
  const makes = (await Promise.all(tasks.map((x) => {
    assert.ok(x.kind === "compute", "code settles it, and no model or person is asked");
    const made = x.compute(factsOf(given));
    return Effect.isEffect(made) ? Effect.runPromise(made) : made;
  }))).flat();
  assert.deepEqual(makes.map((x) => x.id).toSorted(), rules.map((x) => x.id).toSorted(), "its tasks make what the rules say, and no record more");
  assert.deepEqual([did.refused, did.needs], [[], []], "the door takes every record, and nothing it needs is said to be missing");
  assert.deepEqual(did.wrote.toSorted((x, y) => x.id.localeCompare(y.id)), rules.toSorted((x, y) => x.id.localeCompare(y.id)), "what reached the door is what the rules say");
  const bare = await throughTheProgram(a, [], wanted);
  assert.deepEqual([bare.wrote, bare.needs], [[], [...new Set(waitsOn(await run(a, [])))]], "with no record at all it writes nothing, and asks for what the rules wait on");
});

test("11.1.1.4 has to ask for the approved risk policy to be told, and once for each policy", async () => {
  const r = only(await does(tellTheRiskPolicy, [[Policy, [policy(), policy({ id: "pay", topic: "treasury" })]]]));
  assert.deepEqual([r["wants"], r["from"], r["raised"], r["status"], r["basis"]], ["training-record", "11.1.1.4", TODAY, "requested", ["policy/risk-policy"]]);
  assert.match(String(r["about"]), /Test risk policy.*Everybody who works here/);
});
test("11.1.1.4 has to wait when no policy on risk is approved, and never tell a draft", async () => {
  for (const held of [[], [policy({ status: "draft" })], [policy({ status: "in-review" })], [policy({ status: "retired" })]]) {
    const o = await does(tellTheRiskPolicy, [[Policy, held]]);
    assert.deepEqual([ids(o), waitsOn(o)], [[], ["policy"]]);
  }
});
test("11.1.1.4 has to ask again when another policy takes its place, and leave the first request alone", async () => {
  const first = await does(tellTheRiskPolicy, [[Policy, [policy()]]]);
  const next = await does(tellTheRiskPolicy, [[Policy, [policy({ status: "superseded" }), policy({ id: "risk-policy-2", supersedes: "risk-policy" })]], [Request, first.records.map((r) => r.value)]]);
  assert.deepEqual(only(next)["basis"], ["policy/risk-policy-2"]);
});

test("11.1.1.5 has to ask the board to look at the live risks, the largest expected loss first and the emerging ones last", async () => {
  const r = only(await does(putRiskBeforeTheBoard, [[Board, [board]], [Risk, [
    risk("small"), risk("new", { emerging: true, impact: { low: 9e6, high: 9e6, currency: "USD", source: "finance/spend/test" } }),
    risk("large", { impact: { low: 5000, high: 9000, currency: "USD", source: "finance/spend/test" } }), risk("gone", { status: "closed" })]]]));
  assert.deepEqual([r["wants"], r["basis"]], ["board-meeting", ["risk/large", "risk/small", "risk/new"]]);
});
test("11.1.1.5 has to rank each currency by itself, and say that it did", async () => {
  const worth = (id: string, currency: string, high: number): Row => risk(id, { impact: { low: high, high, currency, source: "finance/spend/test" } });
  const r = only(await does(putRiskBeforeTheBoard, [[Board, [board]], [Risk, [worth("usd-small", "USD", 10), worth("eur", "EUR", 500), worth("usd-large", "USD", 1000)]]]));
  assert.deepEqual(r["basis"], ["risk/eur", "risk/usd-large", "risk/usd-small"]);
  assert.match(String(r["about"]), /EUR and USD/);
  assert.doesNotMatch(String(only(await does(putRiskBeforeTheBoard, [[Board, [board]], [Risk, [worth("a", "USD", 10)]]]))["about"]), /currency/);
});
test("11.1.1.5 has to ask once a quarter, whatever changes in it", async () => {
  const first = await does(putRiskBeforeTheBoard, [[Board, [board]], [Risk, [risk("a")]]]);
  const held = [[Board, [board]], [Risk, [risk("a"), risk("b")]], [Request, first.records.map((r) => r.value)]] as const;
  assert.deepEqual(ids(await does(putRiskBeforeTheBoard, held, "2027-06-30")), []);
  assert.equal(ids(await does(putRiskBeforeTheBoard, held, "2027-07-01")).length, 1);
});
test("11.1.1.5 has to ask nothing with no board or no live risk, and wait when the register is empty", async () => {
  assert.deepEqual(await does(putRiskBeforeTheBoard, [[Risk, [risk("a")]]]).then((o) => [ids(o), waitsOn(o)]), [[], []]);
  assert.deepEqual(await does(putRiskBeforeTheBoard, [[Board, [board]], [Risk, [risk("a", { status: "closed" })]]]).then((o) => [ids(o), waitsOn(o)]), [[], []]);
  assert.deepEqual(await does(putRiskBeforeTheBoard, [[Board, [board]]]).then((o) => [ids(o), waitsOn(o)]), [[], ["risk"]]);
});

test("11.1.2.4 has to find a treatment past its day with nothing in place", async () => {
  const r = only(await does(findLateTreatments, [[Risk, [risk("a", late), risk("b", { ...late, treatment_due: TODAY })]]]));
  assert.deepEqual([r["risk"], r["status"], r["owner"], r["grade"], r["criterion"]], ["a", "open", "test-founder", "minor-nonconformity", "risk/a"]);
  assert.match(String(r["condition"]), /2027-05-19/);
});
test("11.1.2.4 has to count an active control or a completed repair as in place, and nothing less", async () => {
  const control = (status: string): Row => ({ id: "c", name: "Test", objective: "Test", kind: "preventive", owner: "test-founder", status, risks: ["a"] });
  const found = async (held: Held): Promise<number> => (await does(findLateTreatments, [[Risk, [risk("a", late)]], ...held])).records.length;
  assert.deepEqual([await found([[Control, [control("active")]]]), await found([[Control, [control("proposed")]]]), await found([[CorrectiveAction, [repair({ status: "completed" })]]]), await found([[CorrectiveAction, [repair()]]])], [0, 1, 0, 1]);
});
test("11.1.2.4 has to say so when a risk under treatment has no day, and leave a risk that is closed or accepted alone", async () => {
  assert.equal(only(await does(findLateTreatments, [[Risk, [risk("a", { status: "treating" })]]]))["grade"], "observation");
  assert.deepEqual(ids(await does(findLateTreatments, [[Risk, [risk("a", { ...late, status: "closed" }), risk("b", { ...late, treatment: "accept" })]]])), []);
  assert.deepEqual(ids(await does(findLateTreatments, [])), []);
});
test("11.1.2.4 has to count again from a day that was moved, beside the finding about the old one", async () => {
  const first = await does(findLateTreatments, [[Risk, [risk("a", late)]]]), was = first.records.map((r) => r.value);
  const moved: Held = [[Risk, [risk("a", { ...late, treatment_due: "2027-06-01" })]], [AuditFinding, was]];
  assert.deepEqual(ids(await does(findLateTreatments, moved)), []);
  assert.equal(ids(await does(findLateTreatments, moved, "2027-06-02")).length, 1);
});

test("11.1.2.5 has to find a review whose day has passed, and not one that is due today", async () => {
  const r = only(await does(findMissedReviews, [[Risk, [risk("a", { review_date: "2027-05-19" }), risk("b", { review_date: TODAY }), risk("c", { review_date: "2027-01-01", status: "closed" })]]]));
  assert.deepEqual([r["risk"], r["grade"]], ["a", "minor-nonconformity"]);
});
test("11.1.2.5 has to find nothing once a later day is set, or with no risk at all", async () => {
  const first = await does(findMissedReviews, [[Risk, [risk("a", { review_date: "2027-05-19" })]]]);
  assert.equal(first.records.length, 1);
  assert.deepEqual(ids(await does(findMissedReviews, [[Risk, [risk("a")]], [AuditFinding, first.records.map((r) => r.value)]])), []);
  assert.deepEqual(ids(await does(findMissedReviews, [])), []);
});

test("11.1.2.7 has to ask each function that carries a live risk, once a quarter", async () => {
  const risks: Held = [[Risk, [risk("a", { functions: ["it", "finance"] }), risk("b", { functions: ["it"] }), risk("whole"), risk("gone", { functions: ["assets"], status: "closed" })]]];
  const o = await does(askEachFunctionForItsRisks, risks);
  assert.deepEqual(o.records.map((r) => r.value["basis"]).toSorted((x, y) => String(x).length - String(y).length), [["risk/a"], ["risk/a", "risk/b"]]);
  assert.ok(o.records.every((r) => r.value["wants"] === "risk" && r.value["from"] === "11.1.2.7"));
  const held: Held = [...risks, [Request, o.records.map((r) => r.value)]];
  assert.deepEqual([ids(await does(askEachFunctionForItsRisks, held, "2027-06-30")).length, ids(await does(askEachFunctionForItsRisks, held, "2027-07-01")).length], [0, 2]);
});
test("11.1.2.7 has to ask nobody when fewer than two functions carry a live risk", async () => {
  for (const risks of [[], [risk("a", { functions: ["it"] }), risk("whole")]]) assert.deepEqual(ids(await does(askEachFunctionForItsRisks, [[Risk, risks]])), []);
});

test("11.1.2.8 has to find a risk that does not say what its chance rests on or who judged it", async () => {
  const r = only(await does(findRisksOutsideTheProcess, [[Policy, [policy()]], [Risk, [risk("a", { likelihood: { low: 0.1, high: 0.2 } }), risk("b"), risk("c", { likelihood: { low: 0.1, high: 0.2 }, status: "closed" })]]]));
  assert.deepEqual([r["risk"], r["criterion"]], ["a", "policy/risk-policy"]);
});
test("11.1.2.8 has to find a risk kept as an open decision, and not one that was withdrawn or settles something else", async () => {
  const o = await does(findRisksOutsideTheProcess, [[Policy, [policy()]], [DecisionRecord, [decision("x", "open", "risk"), decision("w", "open", "risk"), decision("y", "withdrawn", "risk"), decision("v", "decided", "risk"), decision("z", "open", "policy")]]]);
  leaves(o, ["x", "w"].map((id) => ({ status: "open", title: says(), criterion: "policy/risk-policy", condition: says(`Question ${id}?`), grade: "minor-nonconformity" })));
});
test("11.1.2.8 has to wait when no approved policy on risk says what the process is", async () => {
  const o = await does(findRisksOutsideTheProcess, [[Policy, [policy({ status: "draft" })]], [Risk, [risk("a", { likelihood: { low: 0.1, high: 0.2 } })]]]);
  assert.deepEqual([ids(o), waitsOn(o)], [[], ["policy"]]);
});

test("11.1.2.9 has to find a request still unanswered once its quarter is over", async () => {
  const o = await does(findReportsThatNeverCame, [[Request, [asked(), asked({ id: "now", raised: "2027-04-02" }), asked({ id: "said", status: "approved" }), asked({ id: "off", status: "withdrawn" }), asked({ id: "no", status: "rejected" }), asked({ id: "other", from: "11.1.3.5" })]]]);
  assert.deepEqual([only(o)["criterion"], only(o)["grade"]], ["request/wants-risk--2027-01-01--department--it", "minor-nonconformity"]);
});
test("11.1.2.9 has to say so when a request has no day, and wait when no function was asked", async () => {
  const { raised: _raised, ...undated } = asked();
  assert.equal(only(await does(findReportsThatNeverCame, [[Request, [undated]]]))["grade"], "observation");
  assert.deepEqual(waitsOn(await does(findReportsThatNeverCame, [])), ["request"]);
});

test("11.1.3.5 has to ask for a risk to be assessed again when its latest reading reaches the breach level", async () => {
  const at = async (value: number, direction = "down"): Promise<number> => (await does(askWhenASignTurns, [[Risk, [watched]], [Metric, [metric("m", { target: { value: 1, direction } })]], [MetricReading, [reading("m-1", "m", "2027-05-01", value)]]])).records.length;
  assert.deepEqual([await at(50), await at(49), await at(50, "up"), await at(51, "up")], [1, 0, 1, 0]);
  const r = only(await does(askWhenASignTurns, [[Risk, [watched]], [Metric, [metric("m")]], [MetricReading, [reading("m-1", "m", "2027-05-01", 60)]]]));
  assert.deepEqual([r["wants"], r["basis"]], ["risk", ["risk/a", "metric-reading/m-1"]]);
});
test("11.1.3.5 has to go by the latest reading of what happened, and ask again at a new breach", async () => {
  const held = (...rows: readonly Row[]): Held => [[Risk, [watched]], [Metric, [metric("m")]], [MetricReading, rows]];
  const one = reading("m-1", "m", "2027-05-01", 60), back = reading("m-2", "m", "2027-05-08", 10), two = reading("m-3", "m", "2027-05-15", 70);
  const first = await does(askWhenASignTurns, held(one, reading("f", "m", "2027-12-01", 5, { scenario: "forecast" })));
  assert.equal(first.records.length, 1);
  assert.deepEqual(ids(await does(askWhenASignTurns, held(back, one))), []);
  assert.equal(ids(await does(askWhenASignTurns, [...held(one, back, two), [Request, first.records.map((r) => r.value)]])).length, 1);
});
test("11.1.3.5 has to ask once for a risk whose two signs turned on one day, and name both", async () => {
  const r = only(await does(askWhenASignTurns, [[Risk, [risk("a", { indicators: ["m", "n"] })]], [Metric, [metric("m"), metric("n")]], [MetricReading, [reading("m-1", "m", "2027-05-01", 60), reading("n-1", "n", "2027-05-01", 70)]]]));
  assert.deepEqual([r["id"], r["basis"]], ["wants-risk--2027-05-01--risk--a", ["risk/a", "metric-reading/m-1", "metric-reading/n-1"]]);
  for (const word of ["Test m", "60", "Test n", "70"]) assert.ok(String(r["about"]).includes(word), word);
});
test("11.1.3.5 has to name what a sign lacks and still read the other signs", async () => {
  const { bands: _bands, ...levelless } = metric("levelless");
  const o = await does(askWhenASignTurns, [[Risk, [risk("a", { indicators: ["none", "unread", "levelless", "retired", "m"] })]], [Metric, [metric("unread"), levelless, metric("retired", { status: "retired" }), metric("m")]], [MetricReading, [reading("m-1", "m", "2027-05-01", 60), reading("r-1", "retired", "2027-05-01", 60)]]]);
  assert.deepEqual([o.records.length, waitsOn(o)], [1, ["metric", "metric", "metric-reading"]]);
  for (const id of ["none", "unread", "levelless"]) assert.ok(o.waits.some((w) => holds(w.why, id)), `it says what ${id} lacks`);
  const { target: _target, ...aimless } = metric("m");
  for (const m of [metric("m", { target: { value: 10, direction: "hold" } }), aimless]) {
    const none = await does(askWhenASignTurns, [[Risk, [watched]], [Metric, [m]], [MetricReading, [reading("m-1", "m", "2027-05-01", 60)]]]);
    assert.deepEqual([ids(none), waitsOn(none)], [[], ["metric"]], "a breach has a direction or it is not one");
  }
  assert.deepEqual(ids(await does(askWhenASignTurns, [[Risk, [{ ...watched, status: "closed" }]], [Metric, [metric("m")]], [MetricReading, [reading("m-1", "m", "2027-05-01", 60)]]])), []);
});

const both: Held = [[Metric, [metric(DUTIES_MET), metric(CONTROLS_WORKING)]]];
test("11.2.2.7 has to read the share of duties met this quarter, and leave out what no longer applies or is not due", async () => {
  const o = await does(readTheComplianceScorecard, [...both, [Obligation, [duty("met", { status: "met" }), duty("rolled-on", { due_date: "2028-05-01", last_met: "2027-04-20" }), duty("late"), duty("missed", { status: "missed" }), duty("off", { status: "not-applicable" }), duty("later", { due_date: "2027-06-30" }), duty("before", { status: "met", due_date: "2027-03-31" })]]]);
  const r = only(o);
  assert.deepEqual([r["metric"], r["value"], r["count"], r["unit"], r["as_of"], r["period_start"], r["definition_version"]], [DUTIES_MET, 50, 4, "percent", TODAY, "2027-04-01", "2027-01-01"]);
});
test("11.2.2.7 has to count from the first day of the quarter to today, and call nothing late before its day is over", async () => {
  const share = async (...duties: readonly Row[]): Promise<readonly unknown[]> => {
    const o = await does(readTheComplianceScorecard, [...both, [Obligation, duties]]);
    return o.records.length ? [only(o)["value"], only(o)["count"]] : [];
  };
  const met = duty("met", { status: "met" });
  assert.deepEqual(await share(met, duty("d", { due_date: "2027-04-01" })), [50, 2], "late since the first day of the quarter");
  assert.deepEqual(await share(met, duty("d", { due_date: "2027-03-31" })), [100, 1], "the last quarter's");
  assert.deepEqual(await share(met, duty("d", { due_date: TODAY })), [100, 1], "due today is not late");
  assert.deepEqual(await share(met, duty("d", { due_date: "2027-03-31", status: "missed" })), [100, 1], "missed in the last quarter");
  assert.deepEqual(await share(met, duty("d", { due_date: TODAY, status: "missed" })), [50, 2], "missed today");
  assert.deepEqual(await share(duty("d", { due_date: TODAY, status: "met" }), duty("late")), [50, 2], "met today");
  assert.deepEqual(await share(duty("d", { due_date: "2028-05-01", last_met: "2027-04-01" })), [100, 1], "met on the first day");
  assert.deepEqual(await share(duty("d", { due_date: "2028-05-01", last_met: TODAY })), [100, 1], "met today, and rolled on");
  assert.deepEqual(await share(duty("d", { status: "not-applicable", last_met: "2027-05-01" })), [], "no longer owed, though it was met");
});
test("11.2.2.7 has to read again the next day, and leave out a definition day nobody gave", async () => {
  const { defined_on: _day, ...undated } = metric(DUTIES_MET);
  const held: Held = [[Metric, [undated]], [Obligation, [duty("met", { status: "met" })]]];
  const o = await does(readTheComplianceScorecard, held);
  assert.ok(!("definition_version" in only(o)));
  assert.equal((await does(readTheComplianceScorecard, [...held, [MetricReading, o.records.map((r) => r.value)]], "2027-05-21")).records.length, 1);
});
test("11.2.2.7 has to go by each active control's latest test, and say how many were never tested", async () => {
  const o = await does(readTheComplianceScorecard, [...both, [Control, [control("a"), control("b"), control("c"), control("never"), control("old", { status: "retired" })]],
    [ControlTest, [tested("a2", "a", "2027-05-02", "effective"), tested("a1", "a", "2027-01-02", "ineffective"), tested("b1", "b", "2027-05-02", "partly-effective"), tested("c1", "c", "2027-05-02", "effective"), tested("c2", "c", "2027-05-03", "not-tested"), tested("o1", "old", "2027-05-02", "ineffective")]]]);
  const r = only(o);
  assert.deepEqual([r["metric"], r["value"], r["count"]], [CONTROLS_WORKING, 66.7, 3]);
  assert.match(String(r["note"]), /\b1\b/);
});
test("11.2.2.7 has to leave out a test dated after today, and count the worse of two tests on one day", async () => {
  const share = async (tests: readonly Row[]): Promise<unknown> => only(await does(readTheComplianceScorecard, [[Metric, [metric(CONTROLS_WORKING)]], [Control, [control("c")]], [ControlTest, tests]]))["value"];
  assert.equal(await share([tested("now", "c", "2027-05-01", "effective"), tested("later", "c", "2027-06-01", "ineffective")]), 100);
  assert.equal(await share([tested("today", "c", TODAY, "effective")]), 100);
  assert.equal(await share([tested("one", "c", "2027-05-01", "effective"), tested("two", "c", "2027-05-01", "ineffective")]), 0);
});
test("11.2.2.7 has to make up no figure: none with nothing to count, and none for a metric nobody made active", async () => {
  assert.deepEqual(await does(readTheComplianceScorecard, both).then((o) => [ids(o), waitsOn(o)]), [[], []]);
  const o = await does(readTheComplianceScorecard, [[Metric, [metric(DUTIES_MET), metric(CONTROLS_WORKING, { status: "proposed" })]], [Obligation, [duty("met", { status: "met" })]], [Control, [control("a")]], [ControlTest, [tested("a1", "a", "2027-05-02", "effective")]]]);
  assert.deepEqual([only(o)["metric"], waitsOn(o)], [DUTIES_MET, ["metric"]]);
});

test("11.3.3 has to put one open question that says what the repair needs and what cash there is", async () => {
  const r = only(await does(askForWhatARepairNeeds, [[CorrectiveAction, [repair()]], [MoneySummary, [cash]]]));
  assert.deepEqual([r["status"], r["options"], String(r["due"]).slice(0, 10)], ["open", [...RESOURCES], "2027-06-01"]);
  assert.match(String(r["question"]), /\b8 hours/);
  assert.ok(holds(String(r["note"]), "42") && !String(r["note"]).includes("4200"), `a money summary holds cents, so the cash is 42 dollars: ${String(r["note"])}`);
  assert.match(String(only(await does(askForWhatARepairNeeds, [[CorrectiveAction, [repair()]]]))["note"]), /not known/);
});
test("11.3.3 has to ask for the money and the hours only after a person's yes", async () => {
  const question = only(await does(askForWhatARepairNeeds, [[CorrectiveAction, [repair()]]]));
  const after = async (over: Row, c = repair()): Promise<readonly unknown[]> => (await does(askForWhatARepairNeeds, [[CorrectiveAction, [c]], [DecisionRecord, [{ ...question, ...over }]]])).records.map((r) => r.value["wants"]).toSorted();
  assert.deepEqual(await after({}), []);
  assert.deepEqual(await after({ status: "decided", answer: RESOURCES[1] }), []);
  assert.deepEqual(await after({ status: "decided", answer: RESOURCES[0] }), ["budget", "people"]);
  for (const status of ["on-hold", "cancelled", "completed"]) assert.deepEqual(await after({ status: "decided", answer: RESOURCES[0] }, repair({ status })), []);
});
test("11.3.3 has to wait on a plan that says no hours or no day", async () => {
  for (const step of [{ id: "s1", step: "Test step", due: "2027-06-01" }, { id: "s1", step: "Test step", hours: 3 }]) {
    const o = await does(askForWhatARepairNeeds, [[CorrectiveAction, [repair({ steps: [step] })]], [MoneySummary, [cash]]]);
    assert.deepEqual([ids(o), waitsOn(o)], [[], ["corrective-action"]]);
  }
});
test("11.3.3 has to ask only for the steps still to do, and nothing when none is left", async () => {
  const step = (id: string, hours: number, due: string, over: Row = {}): Row => ({ id, step: "Test step", hours, due, ...over }), over = { done: "2027-05-01" };
  const r = only(await does(askForWhatARepairNeeds, [[CorrectiveAction, [repair({ steps: [step("s1", 5, "2027-05-01", over), step("s2", 3, "2027-06-10")] })]]]));
  assert.ok(holds(String(r["question"]), "3") && holds(String(r["question"]), "2027-06-10"), String(r["question"]));
  const none = await does(askForWhatARepairNeeds, [[CorrectiveAction, [repair({ steps: [step("s1", 5, "2027-05-01", over)] })]]]);
  assert.deepEqual([ids(none), waitsOn(none)], [[], []]);
});

test("11.4.5 has to ask for every function the risk touches to be told what a finished repair taught", async () => {
  const r = only(await does(shareTheLesson, [[CorrectiveAction, [done]], [Risk, [risk("a", { functions: ["it", "finance"], status: "closed" })]]]));
  assert.deepEqual([r["wants"], r["basis"]], ["training-record", ["corrective-action/repair", "risk/a"]]);
  assert.match(String(r["about"]), /it, finance.*Nobody checked the copy/);
  assert.match(String(only(await does(shareTheLesson, [[CorrectiveAction, [done]], [Risk, [risk("a")]]]))["about"]), /every function/);
});
test("11.4.5 has to ask nothing for a repair that is not finished or a risk that touches one function", async () => {
  assert.deepEqual(ids(await does(shareTheLesson, [[CorrectiveAction, [repair(), repair({ id: "off", status: "cancelled" })]], [Risk, [risk("a")]]])), []);
  assert.deepEqual(ids(await does(shareTheLesson, [[CorrectiveAction, [done]], [Risk, [risk("a", { functions: ["it"] })]]])), []);
});
test("11.4.5 has to wait on the cause, or on the risk the repair names", async () => {
  const { root_cause: _cause, ...causeless } = done;
  assert.deepEqual(waitsOn(await does(shareTheLesson, [[CorrectiveAction, [causeless]], [Risk, [risk("a")]]])), ["corrective-action"]);
  assert.deepEqual(waitsOn(await does(shareTheLesson, [[CorrectiveAction, [done]]])), ["risk"]);
});
