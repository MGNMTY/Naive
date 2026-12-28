// The test values the cases of what-the-activities-write-test.ts start from, and the eleven specifications they hold.
// Every value is a test value, and what-the-activities-write-spec-test.ts holds each to its schema.

import { requestIdFor } from "../../engine/program/request-id.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { Board } from "../../records/types/board.record.ts";
import { Control } from "../../records/types/control.record.ts";
import { ControlTest } from "../../records/types/control-test.record.ts";
import { CorrectiveAction } from "../../records/types/corrective-action.record.ts";
import { DecisionRecord } from "../../records/types/decision-record.record.ts";
import { Department } from "../../records/types/department.record.ts";
import { Metric } from "../../records/types/metric.record.ts";
import { MetricReading } from "../../records/types/metric-reading.record.ts";
import { MoneySummary } from "../../records/types/money-summary.record.ts";
import { Obligation } from "../../records/types/obligation.record.ts";
import { Policy } from "../../records/types/policy.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { Risk } from "../../records/types/risk.record.ts";
import type { WhatItWrites } from "./what-an-activity-writes.ts";
import { tellTheRiskPolicy } from "./11.1-manage-enterprise-risk/11.1.1-establish-the-enterprise-risk-framework-and-policies/11.1.1.4-coordinate-the-sharing-of-risk-knowledge-across-the-organization/what-it-writes.ts";
import { putRiskBeforeTheBoard } from "./11.1-manage-enterprise-risk/11.1.1-establish-the-enterprise-risk-framework-and-policies/11.1.1.5-prepare-and-report-enterprise-risk-to-executive-management-and-board/what-it-writes.ts";
import { findLateTreatments } from "./11.1-manage-enterprise-risk/11.1.2-oversee-and-coordinate-enterprise-risk-management-activities/11.1.2.4-verify-business-unit-and-functional-risk-mitigation-plans-are-implemented/what-it-writes.ts";
import { findMissedReviews } from "./11.1-manage-enterprise-risk/11.1.2-oversee-and-coordinate-enterprise-risk-management-activities/11.1.2.5-ensure-risks-and-risk-mitigation-actions-are-monitored/what-it-writes.ts";
import { askEachFunctionForItsRisks } from "./11.1-manage-enterprise-risk/11.1.2-oversee-and-coordinate-enterprise-risk-management-activities/11.1.2.7-coordinate-business-unit-and-functional-risk-management-activities/what-it-writes.ts";
import { findRisksOutsideTheProcess } from "./11.1-manage-enterprise-risk/11.1.2-oversee-and-coordinate-enterprise-risk-management-activities/11.1.2.8-ensure-that-each-business-unit-function-follows-the-enterprise-risk-management-process/what-it-writes.ts";
import { findReportsThatNeverCame } from "./11.1-manage-enterprise-risk/11.1.2-oversee-and-coordinate-enterprise-risk-management-activities/11.1.2.9-ensure-that-each-business-unit-function-follows-the-enterprise-risk-reporting-process/what-it-writes.ts";
import { askWhenASignTurns } from "./11.1-manage-enterprise-risk/11.1.3-manage-business-unit-and-function-risk/11.1.3.5-monitor-risks/what-it-writes.ts";
import { CONTROLS_WORKING, DUTIES_MET, readTheComplianceScorecard } from "./11.2-manage-compliance/11.2.2-manage-regulatory-compliance/11.2.2.7-compile-and-communicate-compliance-scorecard-s/what-it-writes.ts";
import { askForWhatARepairNeeds } from "./11.3-manage-remediation-efforts/11.3.3-identify-dedicate-resources/what-it-writes.ts";
import { shareTheLesson } from "./11.4-manage-business-resiliency/11.4.5-share-knowledge-of-specific-risks-across-other-parts-of-the-organization/what-it-writes.ts";
export const ALL: readonly WhatItWrites[] = [tellTheRiskPolicy, putRiskBeforeTheBoard, findLateTreatments, findMissedReviews, askEachFunctionForItsRisks, findRisksOutsideTheProcess, findReportsThatNeverCame, askWhenASignTurns, readTheComplianceScorecard, askForWhatARepairNeeds, shareTheLesson];

export const TODAY = "2027-05-20";
export type Row = Readonly<Record<string, unknown>>;
export type Held = readonly (readonly [RecordHandle, readonly Row[]])[];

export const policy = (over: Row = {}): Row => ({ id: "risk-policy", title: "Test risk policy", topic: "risk", purpose: "Test", scope: "Everybody who works here.", owner: "test-founder", rules: [{ id: "r1", text: "Write every risk down." }], effective_from: "2027-04-01", review_date: "2028-04-01", status: "approved", ...over });
export const risk = (id: string, over: Row = {}): Row => ({ id, title: `Test ${id}`, cause: "Test cause", consequence: "Test consequence", category: "operational", owner: "test-founder", likelihood: { low: 0.1, high: 0.2, basis: "test", by: "test-founder" }, impact: { low: 100, high: 200, currency: "USD", source: "finance/spend/test" }, treatment: "reduce", status: "open", review_date: "2027-09-01", ...over });
export const repair = (over: Row = {}): Row => ({ id: "repair", title: "Test repair", owner: "test-founder", status: "active", risk: "a", root_cause: "Nobody checked the copy.", steps: [{ id: "s1", step: "Test step", due: "2027-06-10", hours: 6 }, { id: "s2", step: "Second step", due: "2027-06-01", hours: 2 }], ...over });
export const metric = (id: string, over: Row = {}): Row => ({ id, name: `Test ${id}`, information_need: "Test", kind: "indicator", attribute: "test", unit: "percent", status: "active", defined_on: "2027-01-01", target: { value: 10, direction: "down" }, bands: { breach: 50 }, ...over });
export const reading = (id: string, of: string, as_of: string, value: number, over: Row = {}): Row => ({ id, metric: of, as_of, value, ...over });
export const asked = (over: Row = {}): Row => ({ id: requestIdFor(Risk, { type: Department, id: "it" }, "2027-01-01"), wants: "risk", about: "Test", from: "11.1.2.7", basis: ["risk/a"], raised: "2027-01-10", status: "requested", ...over });
export const board: Row = { updated: "2027-01-01", boards: [{ id: "test-board", kind: "formal", seats: [] }] };
export const duty = (id: string, over: Row = {}): Row => ({ id, title: id, kind: "report", authority: "Test authority", basis: "Test rule", recurrence: "annual", due_date: "2027-05-01", prep_days: 1, owner: "test-founder", status: "upcoming", ...over });
export const control = (id: string, over: Row = {}): Row => ({ id, name: id, objective: "Test", kind: "preventive", owner: "test-founder", status: "active", ...over });
export const tested = (id: string, of: string, tested_on: string, result: string): Row => ({ id, control: of, tested_on, method: "inspection", result });
export const decision = (id: string, status: string, record: string): Row => ({ id, question: `Question ${id}?`, status, decides: { record } });
/** A money summary holds cents, so this is 42 dollars. */
export const cash: Row = { source: "test", as_of: "2027-05-01", synced_at: "2027-05-01T09:00:00Z", cash: { amount: 4200, currency: "USD" } };

export const late = { treatment_due: "2027-05-19", status: "treating" };
export const watched = risk("a", { indicators: ["m"] });
export const done = repair({ status: "completed" });
/** One business for each activity that makes it write. */
export const BUSINESSES: readonly { readonly a: WhatItWrites; readonly given: Held }[] = [
  { a: tellTheRiskPolicy, given: [[Policy, [policy(), policy({ id: "pay", topic: "treasury" })]]] },
  { a: putRiskBeforeTheBoard, given: [[Board, [board]], [Risk, [risk("small"), risk("rare", { likelihood: { low: 0.001, high: 0.002, basis: "test", by: "test-founder" }, impact: { low: 8000, high: 10000, currency: "USD", source: "finance/spend/test" } }), risk("new", { emerging: true, impact: { low: 9e6, high: 9e6, currency: "USD", source: "finance/spend/test" } }), risk("large", { impact: { low: 5000, high: 9000, currency: "USD", source: "finance/spend/test" } }), risk("gone", { status: "closed" })]]] },
  { a: findLateTreatments, given: [[Risk, [risk("a", late), risk("b", { ...late, treatment_due: "2027-03-01", status: "open", owner: "test-other" }), risk("c", { ...late, treatment_due: TODAY }), risk("d", { status: "treating" }), risk("e", { status: "treating" }), risk("f")]]] },
  { a: findMissedReviews, given: [[Risk, [risk("a", { review_date: "2027-05-19" }), risk("b", { review_date: "2027-02-01", owner: "test-other" }), risk("c", { review_date: TODAY })]]] },
  { a: askEachFunctionForItsRisks, given: [[Risk, [risk("a", { functions: ["it", "finance"] }), risk("b", { functions: ["it"] }), risk("whole"), risk("gone", { functions: ["assets"], status: "closed" })]]] },
  { a: findRisksOutsideTheProcess, given: [[Policy, [policy()]], [Risk, [risk("a", { likelihood: { low: 0.1, high: 0.2, by: "test-founder" } }), risk("b", { owner: "test-other", likelihood: { low: 0.1, high: 0.2, basis: "test" } }), risk("c")]], [DecisionRecord, [decision("x", "open", "risk")]]] },
  { a: findReportsThatNeverCame, given: [[Request, [asked(), asked({ id: requestIdFor(Risk, { type: Department, id: "finance" }, "2026-10-01"), raised: "2026-12-01" }), asked({ id: "now", raised: "2027-04-01" }), asked({ id: "undated-1", raised: undefined }), asked({ id: "undated-2", raised: undefined })]]] },
  { a: askWhenASignTurns, given: [[Risk, [watched, risk("b", { indicators: ["m", "n"] })]], [Metric, [metric("m"), metric("n", { bands: { breach: 7 }, target: { value: 9, direction: "up" } })]], [MetricReading, [reading("m-1", "m", "2027-05-01", 60), reading("n-1", "n", "2027-05-02", 3)]]] },
  { a: readTheComplianceScorecard, given: [[Metric, [metric(DUTIES_MET), metric(CONTROLS_WORKING, { defined_on: "2027-02-01" })]], [Obligation, [duty("met", { status: "met" }), duty("late"), duty("missed", { status: "missed" })]], [Control, [control("a"), control("never"), control("nor-this")]], [ControlTest, [tested("a1", "a", "2027-05-02", "effective")]]] },
  { a: askForWhatARepairNeeds, given: [[CorrectiveAction, [repair({ steps: [...(repair()["steps"] as readonly Row[]), { id: "s3", step: "Test step nobody has weighed" }] }), repair({ id: "plan", title: "Test plan", status: "proposed" }), repair({ id: "agreed", title: "Test agreed" }), repair({ id: "agreed-2", title: "Test second" })]], [MoneySummary, [cash]]] },
  { a: shareTheLesson, given: [[CorrectiveAction, [done, repair({ id: "second", title: "Test second", status: "completed", risk: "b", root_cause: "The key was shared." })]], [Risk, [risk("a", { functions: ["it", "finance"], status: "closed" }), risk("b")]]] },
];
export const givenTo = (a: WhatItWrites): Held => BUSINESSES.find((b) => b.a === a)?.given ?? [];
