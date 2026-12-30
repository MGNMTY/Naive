// What opens an activity, what it asks a worker or a person for, and when it is met, where the runs of
// ./writes-acceptance-test.ts do not look: a record that another activity wrote first, or one that belongs to other work.
// Each case reads the activity's own guard, task or check over records in memory.
//
//   node packages/naive/src/functions/capabilities/entries-and-exits-test.ts

import assert from "node:assert/strict";
import { test } from "node:test";
import { placeOf } from "../../engine/program/acts.ts";
import type { Activity, Facts, Rec } from "../../engine/program/program.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { DecisionRecord } from "../../records/types/decision-record.record.ts";
import { KnowledgeArticle } from "../../records/types/knowledge-article.record.ts";
import { Metric } from "../../records/types/metric.record.ts";
import { MetricReading } from "../../records/types/metric-reading.record.ts";
import { Policy } from "../../records/types/policy.record.ts";
import { Postmortem } from "../../records/types/postmortem.record.ts";
import { Process } from "../../records/types/process.record.ts";
import { Project } from "../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../records/types/project-stakeholder-register.record.ts";
import { Risk } from "../../records/types/risk.record.ts";
import { Obligation } from "../../records/types/obligation.record.ts";
import { programs } from "./programs.ts";

const TODAY = "2026-01-02";
const activityOf = (id: string): Activity => {
  const found = programs.map((p) => p.activities[id]).find((a) => a !== undefined);
  assert.ok(found, `no program does ${id}`);
  return found;
};
const having = (...of: readonly (readonly [RecordHandle, ...Readonly<Record<string, unknown>>[]])[]): Facts => ({
  today: TODAY, met: new Set(), verdicts: new Map(),
  records: new Map(of.map(([type, ...rs]) => [placeOf(type), rs.map((value): Rec => ({ id: String(value["id"]), value }))])),
});
const opens = (id: string, f: Facts): boolean => activityOf(id).entry.holds(f);
/** What a worker is asked for by one task: the records it is asked about. */
const askedOf = (id: string, task: string, f: Facts): readonly string[] => {
  const t = activityOf(id).tasks[`${id}.${task}`];
  assert.ok(t?.kind === "generate" && t.each, `${id}.${task} asks no worker about each of several records`);
  return t.each(f).map((b) => String(b.about));
};
const inputsOf = (id: string, task: string, f: Facts): readonly Readonly<Record<string, unknown>>[] => {
  const t = activityOf(id).tasks[`${id}.${task}`];
  assert.ok(t?.kind === "generate" && t.each);
  return t.each(f).map((b) => b.inputs as Readonly<Record<string, unknown>>);
};
/** Whether a person's answer to one task can stand, or why it cannot. */
const refusal = (id: string, task: string, r: Readonly<Record<string, unknown>>, f: Facts): string | null => {
  const t = activityOf(id).tasks[`${id}.${task}`];
  assert.ok(t?.kind === "person" && t.refuses, `${id}.${task} refuses no answer`);
  return t.refuses({ id: String(r["id"]), value: r }, f);
};
const why = (id: string, f: Facts): string => activityOf(id).exit.check(f).why;

test("13.3.1.5: an answer that is none of the options does not agree a quality plan", () => {
  const plan = { id: "how-we-keep-quality-in-test-repair-2026-01-02", options: ["Yes: count the days", "Change it first"] };
  assert.notEqual(refusal("13.3.1.5", "N2", { ...plan, answer: "Yes" }, having()), null);
  assert.equal(refusal("13.3.1.5", "N2", { ...plan, answer: "Yes: count the days" }, having()), null);
});

const change = { id: "test-change", name: "Test change", kind: "process", status: "active", purpose: "Test value", deliverables: ["A page"] };
const group = { id: "test-desk", name: "Test desk", project: "test-change", interest: "Test value", headcount: 2 };
test("13.4.2.4: an audience whose worries were written down first still gets how closely it is involved", () => {
  assert.deepEqual(askedOf("13.4.2.4", "N1", having([Project, change], [ProjectStakeholderRegister, { ...group, sensitivities: [] }])), ["test-desk"]);
  assert.deepEqual(askedOf("13.4.2.4", "N1", having([Project, change], [ProjectStakeholderRegister, { ...group, sensitivities: [], engagement: "inform", needs: "Know it" }])), []);
});
test("13.4.2.2: a group whose needs were written down first still gets its gain and its loss", () => {
  assert.deepEqual(askedOf("13.4.2.2", "N1", having([Project, change], [ProjectStakeholderRegister, { ...group, needs: "Know it" }])), ["test-desk"]);
});
test("13.4.3.4: work of another kind than a change to how people work opens nothing", () => {
  const says = (f: Facts) => activityOf("13.4.3.4").entry.lacks?.(f) ?? activityOf("13.4.3.4").entry.holds(f);
  const counting = { id: "test-people", name: "Test people on the new way", kind: "base", attribute: "people who did the work the new way", unit: "people", frequency: "weekly", status: "active", information_need: "Test value" };
  const dates = { milestones: [{ id: "tried", name: "Tried", due: "2026-03-01" }] };
  assert.equal(opens("13.4.3.4", having([Project, { ...change, ...dates }], [ProjectStakeholderRegister, group], [Metric, counting])), true, String(says(having([Project, { ...change, ...dates }], [ProjectStakeholderRegister, group], [Metric, counting]))));
  assert.equal(opens("13.4.3.4", having([Project, { ...change, ...dates, kind: "product" }], [ProjectStakeholderRegister, group], [Metric, counting])), false);
});

const made = { id: "test-faster", name: "Test faster", status: "completed", ends: "2025-11-30", benefits: [{ what: "Sooner", metric: "test-days" }] };
const days = { id: "test-days", name: "Test days", unit: "days", target: { value: 4, direction: "down" }, bands: { breach: 8 }, entity: "test-onboarding" };
const slid = { id: "test-days-2025-12-31", metric: "test-days", as_of: "2025-12-31", value: 9, count: 6 };
const onboarding = { id: "test-onboarding", name: "Test onboarding", purpose: "Test value", owner: "test-founder", trigger: "t", status: "active", steps: [{ id: "send", do: "Send" }] };
const look = (id: string, project: string) => ({ id: `looking-back-on-${id}`, project, status: "reviewed", date: "2025-11-30", contributing_causes: [`why ${id}`] });
test("13.4.4.3: a figure no change was to move is no improvement that slipped", () => {
  assert.equal(opens("13.4.4.3", having([Project, made], [Metric, days], [MetricReading, slid], [Process, onboarding])), true);
  assert.equal(opens("13.4.4.3", having([Project, { ...made, benefits: [{ what: "Fewer calls", metric: "test-calls" }] }], [Metric, days], [MetricReading, slid], [Process, onboarding])), false);
});
test("13.4.4.3: the causes come from the look back on the change that was to move the figure, however many look backs there are", () => {
  const causes = (...looks: readonly Readonly<Record<string, unknown>>[]) => inputsOf("13.4.4.3", "N3", having([Project, made], [Metric, days], [MetricReading, slid], [Process, onboarding], [Postmortem, ...looks])).map((i) => i["causes"]);
  assert.deepEqual(causes(look("other", "test-other")), []);
  assert.deepEqual(causes(look("other", "test-other"), look("faster", "test-faster")), [["why faster"]]);
});

test("13.5.4.3: a measure on record that is of no part of the knowledge system does not open it", () => {
  const read = { id: "test-heating-oil-used-2025-12-31", metric: "test-heating-oil-used", as_of: "2025-12-31", value: 80, unit: "percent" };
  assert.equal(opens("13.5.4.3", having([MetricReading, read], [Metric, { id: "test-heating-oil-used", name: "Test oil", information_need: "How much oil is left?" }])), false);
  assert.equal(opens("13.5.4.3", having([MetricReading, { ...read, metric: "our-own-files-used" }], [Metric, { id: "our-own-files-used", name: "Test files" }])), true);
});
test("13.5.2.1: a reading of another measure does not count as the level of an area", () => {
  const f = having([Metric, { id: "test-levels", name: "Test levels of keeping knowledge", unit: "level", status: "active" }], [MetricReading, { id: "test-change-people-affected-2026-01-02", metric: "test-change", as_of: TODAY, value: 1 }]);
  assert.equal(why("13.5.2.1", f), "no metric-reading was written");
});

test("13.9.2.3: a danger that has gone is told apart from the ones that stand", () => {
  const f = having([Obligation, { id: "test-duty", title: "Test duty", status: "active", basis: "b" }], [Risk, { id: "test-burns", title: "Test burns", category: "operational", status: "closed" }]);
  for (const i of inputsOf("13.9.2.3", "N3", f)) { assert.deepEqual(i["dangers"], []); assert.equal((i["closed_dangers"] as readonly unknown[]).length, 1); }
});
const safety = { id: "test-safer", name: "Test safer", portfolio: "safety-and-environment", cost_to_date: { value: 10, currency: "USD" } };
test("13.9.3.1: work that was cancelled is not asked what it saves", () => {
  assert.doesNotMatch(why("13.9.3.1", having([Project, { ...safety, status: "active", benefits: [{ metric: "saved-by-test-safer" }] }, { ...safety, id: "test-cancelled", status: "cancelled" }],
    [MetricReading, { id: "saved-by-test-safer-2025-12-31", metric: "saved-by-test-safer", entity: "test-safer", period_start: "2025-01-01", as_of: "2025-12-31", components: [], value: 1, source: "s" }])), /project/);
});
test("13.9.3.4: the waste of one product is not the waste of the business", () => {
  assert.equal(opens("13.9.3.4", having([Metric, { id: "largest-effect-of-test-lamp", attribute: "weight of waste", unit: "kg" }])), false);
  assert.equal(opens("13.9.3.4", having([Metric, { id: "waste-made", attribute: "weight of waste", unit: "kg" }])), true);
});
test("13.9.3.6: an answer drafted before a policy was approved is asked who it holds for once one is", () => {
  const answer = { id: "answer-on-safety-2025-12-30", title: "t", issue: "i", resolution: "r", cause: "No rule yet", owner: "o", audience: "internal", status: "draft" };
  const policy = { id: "test-safety", title: "Test safety", topic: "other", status: "approved" };
  assert.deepEqual(askedOf("13.9.3.6", "N3", having([KnowledgeArticle, answer])), []);
  assert.deepEqual(askedOf("13.9.3.6", "N3", having([KnowledgeArticle, answer], [Policy, policy])), [answer.id]);
  assert.equal(activityOf("13.9.3.6").exit.check(having([KnowledgeArticle, { ...answer, status: "approved" }], [Policy, policy])).ok, true);
});
test("13.1.1.4: a measure of something else does not open the review of processes", () => {
  const active = [Process, onboarding] as const;
  assert.equal(opens("13.1.1.4", having(active, [Metric, { id: "test-sales", attribute: "sales in a month" }], [DecisionRecord])), false);
  assert.equal(opens("13.1.1.4", having(active, [Metric, { id: "test-kept-up-to-date", attribute: "reviewed by its date" }], [DecisionRecord])), true);
});
