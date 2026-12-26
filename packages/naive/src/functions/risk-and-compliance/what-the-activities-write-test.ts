// What the eleven activities of this function that write no record today have to write. Their specification is in the
// `what-it-writes.ts` of each one's folder, and every case marked "has to" fails today, because nothing of it is built:
// the cases are the specification, and wait for a person to agree it. The rest pass, and show that the specification can
// be built: each names only fields its record has, and each record the cases expect is one its schema accepts.
// Every value here is a test value.
//   node packages/naive/src/functions/risk-and-compliance/what-the-activities-write-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { Effect } from "effect";
import { placeOf } from "../../engine/program/acts.ts";
import type { Facts, Rec } from "../../engine/program/program.ts";
import { schemaOf, validate } from "../../engine/generators/generate.ts";
import type { RecordHandle } from "../../records/record-type.ts";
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
import type { Outcome, WhatItWrites } from "./what-an-activity-writes.ts";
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

const ALL: readonly WhatItWrites[] = [tellTheRiskPolicy, putRiskBeforeTheBoard, findLateTreatments, findMissedReviews, askEachFunctionForItsRisks, findRisksOutsideTheProcess, findReportsThatNeverCame, askWhenASignTurns, readTheComplianceScorecard, askForWhatARepairNeeds, shareTheLesson];

const TODAY = "2027-05-20";
type Row = Readonly<Record<string, unknown>>;
type Held = readonly (readonly [RecordHandle, readonly Row[]])[];
const factsOf = (held: Held, today = TODAY): Facts => ({
  today, met: new Set(), verdicts: new Map(),
  records: new Map(held.map(([type, rows]) => [placeOf(type), rows.map((value): Rec => ({ id: String(value["id"] ?? type.id), value }))])),
});
const run = (a: WhatItWrites, held: Held, today = TODAY): Promise<Outcome> => Effect.runPromise(a.work(factsOf(held, today)));

/** Runs the activity, and holds every record it leaves to its schema, to the types and fields it says it fills, and to being written once. */
const does = async (a: WhatItWrites, held: Held, today = TODAY): Promise<Outcome> => {
  const out = await run(a, held, today);
  for (const r of out.records) {
    const said = a.writes.find((w) => validate(w.record.id, r.value).ok && Object.keys(r.value).every((k) => w.fields.includes(k)));
    assert.ok(said, `${r.id} is a record the activity says it writes, whole and with no other field: ${JSON.stringify(r.value)}`);
    assert.equal(r.value["id"], r.id);
  }
  const typeOf = (r: Rec): RecordHandle => a.writes.find((w) => validate(w.record.id, r.value).ok)!.record;
  const after: Held = [...held.map(([t, rows]) => [t, [...rows, ...out.records.filter((r) => typeOf(r).id === t.id).map((r) => r.value)]] as const),
    ...a.writes.filter((w) => !held.some(([t]) => t.id === w.record.id)).map((w) => [w.record, out.records.filter((r) => typeOf(r).id === w.record.id).map((r) => r.value)] as const)];
  assert.deepEqual((await run(a, after, today)).records, [], "a second run on the same records writes nothing more");
  return out;
};
const ids = (o: Outcome): readonly string[] => o.records.map((r) => r.id).toSorted();
const waitsOn = (o: Outcome): readonly string[] => o.waits.map((w) => w.type).toSorted();
const only = (o: Outcome): Row => { assert.equal(o.records.length, 1, JSON.stringify(o)); return o.records[0]!.value; };

const policy = (over: Row = {}): Row => ({ id: "risk-policy", title: "Test risk policy", topic: "risk", purpose: "Test", scope: "Everybody who works here.", owner: "test-founder", rules: [{ id: "r1", text: "Write every risk down." }], effective_from: "2027-04-01", review_date: "2028-04-01", status: "approved", ...over });
const risk = (id: string, over: Row = {}): Row => ({ id, title: `Test ${id}`, cause: "Test cause", consequence: "Test consequence", category: "operational", owner: "test-founder", likelihood: { low: 0.1, high: 0.2, basis: "test", by: "test-founder" }, impact: { low: 100, high: 200, currency: "USD", source: "finance/spend/test" }, treatment: "reduce", status: "open", review_date: "2027-09-01", ...over });
const repair = (over: Row = {}): Row => ({ id: "repair", title: "Test repair", owner: "test-founder", status: "active", risk: "a", root_cause: "Nobody checked the copy.", steps: [{ id: "s1", step: "Test step", due: "2027-06-10", hours: 6 }, { id: "s2", step: "Second step", due: "2027-06-01", hours: 2 }], ...over });
const metric = (id: string, over: Row = {}): Row => ({ id, name: `Test ${id}`, information_need: "Test", kind: "indicator", attribute: "test", unit: "percent", status: "active", defined_on: "2027-01-01", target: { value: 10, direction: "down" }, bands: { breach: 50 }, ...over });
const reading = (id: string, of: string, as_of: string, value: number, over: Row = {}): Row => ({ id, metric: of, as_of, value, ...over });
const asked = (over: Row = {}): Row => ({ id: "review-risks-it-2027-q1", wants: "risk", about: "Test", from: "11.1.2.7", basis: ["risk/a"], raised: "2027-01-10", status: "requested", ...over });
const board: Row = { updated: "2027-01-01", boards: [{ id: "test-board", kind: "formal", seats: [] }] };

test("the specification names only fields its records have, and each activity is one this function has", () => {
  assert.equal(new Set(ALL.map((a) => a.element)).size, 11);
  for (const a of ALL) {
    assert.ok(elements.some((e) => e.id === a.element), a.element);
    for (const w of a.writes) assert.deepEqual(w.fields.filter((k) => !(k in schemaOf(w.record.id).properties)), [], `${a.element} ${w.record.id}`);
    for (const [k, says] of Object.entries(a.inputs)) assert.ok(says.length > 20, `${a.element} says what it does when an input is ${k}`);
  }
});
test("every record the cases start from is one its schema accepts", () => {
  for (const [type, value] of [["policy", policy()], ["risk", risk("a")], ["corrective-action", repair()], ["metric", metric("m")], ["metric-reading", reading("m-1", "m", "2027-05-01", 1)], ["request", asked()], ["board", board]] as const) assert.deepEqual(validate(type, value).errors, [], type);
});

for (const a of ALL) test(`${a.element} has to name what it writes in its element`, () => {
  const e = elements.find((x) => x.id === a.element);
  const out = JSON.stringify(e?.outputs);
  for (const w of a.writes) assert.ok(out.includes(`"id":"${w.record.id}"`), `${a.element} names ${w.record.id}`);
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

const late = { treatment_due: "2027-05-19", status: "treating" };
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
  const d = (id: string, status: string, record: string): Row => ({ id, question: "Test question?", status, decides: { record } });
  const o = await does(findRisksOutsideTheProcess, [[Policy, [policy()]], [DecisionRecord, [d("x", "open", "risk"), d("y", "withdrawn", "risk"), d("z", "open", "policy")]]]);
  assert.match(String(only(o)["condition"]), /Test question/);
});
test("11.1.2.8 has to wait when no approved policy on risk says what the process is", async () => {
  const o = await does(findRisksOutsideTheProcess, [[Policy, [policy({ status: "draft" })]], [Risk, [risk("a", { likelihood: { low: 0.1, high: 0.2 } })]]]);
  assert.deepEqual([ids(o), waitsOn(o)], [[], ["policy"]]);
});

test("11.1.2.9 has to find a request still unanswered once its quarter is over", async () => {
  const o = await does(findReportsThatNeverCame, [[Request, [asked(), asked({ id: "now", raised: "2027-04-02" }), asked({ id: "said", status: "approved" }), asked({ id: "off", status: "withdrawn" }), asked({ id: "no", status: "rejected" }), asked({ id: "other", from: "11.1.3.5" })]]]);
  assert.deepEqual([only(o)["criterion"], only(o)["grade"]], ["request/review-risks-it-2027-q1", "minor-nonconformity"]);
});
test("11.1.2.9 has to say so when a request has no day, and wait when no function was asked", async () => {
  const { raised: _raised, ...undated } = asked();
  assert.equal(only(await does(findReportsThatNeverCame, [[Request, [undated]]]))["grade"], "observation");
  assert.deepEqual(waitsOn(await does(findReportsThatNeverCame, [])), ["request"]);
});

const watched = risk("a", { indicators: ["m"] });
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
test("11.1.3.5 has to name what a sign lacks and still read the other signs", async () => {
  const { bands: _bands, ...levelless } = metric("levelless");
  const o = await does(askWhenASignTurns, [[Risk, [risk("a", { indicators: ["none", "unread", "levelless", "retired", "m"] })]], [Metric, [metric("unread"), levelless, metric("retired", { status: "retired" }), metric("m")]], [MetricReading, [reading("m-1", "m", "2027-05-01", 60), reading("r-1", "retired", "2027-05-01", 60)]]]);
  assert.deepEqual([o.records.length, waitsOn(o)], [1, ["metric", "metric", "metric-reading"]]);
  assert.deepEqual(ids(await does(askWhenASignTurns, [[Risk, [{ ...watched, status: "closed" }]], [Metric, [metric("m")]], [MetricReading, [reading("m-1", "m", "2027-05-01", 60)]]])), []);
});

const duty = (id: string, over: Row = {}): Row => ({ id, title: id, kind: "report", authority: "Test authority", basis: "Test rule", recurrence: "annual", due_date: "2027-05-01", prep_days: 1, owner: "test-founder", status: "upcoming", ...over });
const control = (id: string, over: Row = {}): Row => ({ id, name: id, objective: "Test", kind: "preventive", owner: "test-founder", status: "active", ...over });
const tested = (id: string, of: string, tested_on: string, result: string): Row => ({ id, control: of, tested_on, result });
const both: Held = [[Metric, [metric(DUTIES_MET), metric(CONTROLS_WORKING)]]];
test("11.2.2.7 has to read the share of duties met this quarter, and leave out what no longer applies or is not due", async () => {
  const o = await does(readTheComplianceScorecard, [...both, [Obligation, [duty("met", { status: "met" }), duty("rolled-on", { due_date: "2028-05-01", last_met: "2027-04-20" }), duty("late"), duty("missed", { status: "missed" }), duty("off", { status: "not-applicable" }), duty("later", { due_date: "2027-06-30" }), duty("before", { status: "met", due_date: "2027-03-31" })]]]);
  const r = only(o);
  assert.deepEqual([r["metric"], r["value"], r["count"], r["unit"], r["as_of"], r["period_start"], r["definition_version"]], [DUTIES_MET, 50, 4, "percent", TODAY, "2027-04-01", "2027-01-01"]);
});
test("11.2.2.7 has to go by each active control's latest test, and say how many were never tested", async () => {
  const o = await does(readTheComplianceScorecard, [...both, [Control, [control("a"), control("b"), control("c"), control("never"), control("old", { status: "retired" })]],
    [ControlTest, [tested("a2", "a", "2027-05-02", "effective"), tested("a1", "a", "2027-01-02", "ineffective"), tested("b1", "b", "2027-05-02", "partly-effective"), tested("c1", "c", "2027-05-02", "effective"), tested("c2", "c", "2027-05-03", "not-tested"), tested("o1", "old", "2027-05-02", "ineffective")]]]);
  const r = only(o);
  assert.deepEqual([r["metric"], r["value"], r["count"]], [CONTROLS_WORKING, 66.7, 3]);
  assert.match(String(r["note"]), /\b1\b/);
});
test("11.2.2.7 has to make up no figure: none with nothing to count, and none for a metric nobody made active", async () => {
  assert.deepEqual(await does(readTheComplianceScorecard, both).then((o) => [ids(o), waitsOn(o)]), [[], []]);
  const o = await does(readTheComplianceScorecard, [[Metric, [metric(DUTIES_MET), metric(CONTROLS_WORKING, { status: "proposed" })]], [Obligation, [duty("met", { status: "met" })]], [Control, [control("a")]], [ControlTest, [tested("a1", "a", "2027-05-02", "effective")]]]);
  assert.deepEqual([only(o)["metric"], waitsOn(o)], [DUTIES_MET, ["metric"]]);
});

const cash: Held = [[MoneySummary, [{ source: "test", as_of: "2027-05-01", cash: { amount: 4200, currency: "USD" } }]]];
test("11.3.3 has to put one open question that says what the repair needs and what cash there is", async () => {
  const r = only(await does(askForWhatARepairNeeds, [[CorrectiveAction, [repair()]], ...cash]));
  assert.deepEqual([r["status"], r["options"], String(r["due"]).slice(0, 10)], ["open", [...RESOURCES], "2027-06-01"]);
  assert.match(String(r["question"]), /\b8 hours/);
  assert.match(String(r["note"]), /4200/);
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
    const o = await does(askForWhatARepairNeeds, [[CorrectiveAction, [repair({ steps: [step] })]], ...cash]);
    assert.deepEqual([ids(o), waitsOn(o)], [[], ["corrective-action"]]);
  }
});

const done = repair({ status: "completed" });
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
