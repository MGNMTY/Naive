// The test values the cases of what-the-activities-write-test.ts start from, and the eleven specifications they hold.
// Every value is a test value, and what-the-activities-write-spec-test.ts holds each to its schema.

import type { RecordHandle } from "../../records/record-type.ts";
import type { WhatItWrites } from "./what-an-activity-writes.ts";
import { tellTheRiskPolicy } from "./11.1-manage-enterprise-risk/11.1.1-establish-the-enterprise-risk-framework-and-policies/11.1.1.4-coordinate-the-sharing-of-risk-knowledge-across-the-organization/what-it-writes.ts";
import { putRiskBeforeTheBoard } from "./11.1-manage-enterprise-risk/11.1.1-establish-the-enterprise-risk-framework-and-policies/11.1.1.5-prepare-and-report-enterprise-risk-to-executive-management-and-board/what-it-writes.ts";
import { findLateTreatments } from "./11.1-manage-enterprise-risk/11.1.2-oversee-and-coordinate-enterprise-risk-management-activities/11.1.2.4-verify-business-unit-and-functional-risk-mitigation-plans-are-implemented/what-it-writes.ts";
import { findMissedReviews } from "./11.1-manage-enterprise-risk/11.1.2-oversee-and-coordinate-enterprise-risk-management-activities/11.1.2.5-ensure-risks-and-risk-mitigation-actions-are-monitored/what-it-writes.ts";
import { askEachFunctionForItsRisks } from "./11.1-manage-enterprise-risk/11.1.2-oversee-and-coordinate-enterprise-risk-management-activities/11.1.2.7-coordinate-business-unit-and-functional-risk-management-activities/what-it-writes.ts";
import { findRisksOutsideTheProcess } from "./11.1-manage-enterprise-risk/11.1.2-oversee-and-coordinate-enterprise-risk-management-activities/11.1.2.8-ensure-that-each-business-unit-function-follows-the-enterprise-risk-management-process/what-it-writes.ts";
import { findReportsThatNeverCame } from "./11.1-manage-enterprise-risk/11.1.2-oversee-and-coordinate-enterprise-risk-management-activities/11.1.2.9-ensure-that-each-business-unit-function-follows-the-enterprise-risk-reporting-process/what-it-writes.ts";
import { askWhenASignTurns } from "./11.1-manage-enterprise-risk/11.1.3-manage-business-unit-and-function-risk/11.1.3.5-monitor-risks/what-it-writes.ts";
import { readTheComplianceScorecard } from "./11.2-manage-compliance/11.2.2-manage-regulatory-compliance/11.2.2.7-compile-and-communicate-compliance-scorecard-s/what-it-writes.ts";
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
export const asked = (over: Row = {}): Row => ({ id: "review-risks-it-2027-q1", wants: "risk", about: "Test", from: "11.1.2.7", basis: ["risk/a"], raised: "2027-01-10", status: "requested", ...over });
export const board: Row = { updated: "2027-01-01", boards: [{ id: "test-board", kind: "formal", seats: [] }] };
export const duty = (id: string, over: Row = {}): Row => ({ id, title: id, kind: "report", authority: "Test authority", basis: "Test rule", recurrence: "annual", due_date: "2027-05-01", prep_days: 1, owner: "test-founder", status: "upcoming", ...over });
export const control = (id: string, over: Row = {}): Row => ({ id, name: id, objective: "Test", kind: "preventive", owner: "test-founder", status: "active", ...over });
export const tested = (id: string, of: string, tested_on: string, result: string): Row => ({ id, control: of, tested_on, method: "inspection", result });
export const decision = (id: string, status: string, record: string): Row => ({ id, question: `Question ${id}?`, status, decides: { record } });
/** A money summary holds cents, so this is 42 dollars. */
export const cash: Row = { source: "test", as_of: "2027-05-01", synced_at: "2027-05-01T09:00:00Z", cash: { amount: 4200, currency: "USD" } };
