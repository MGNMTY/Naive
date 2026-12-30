import { E10_4_9 } from "../../../assets/handles.ts";
import { E13, E13_7_3, E13_8_10, E13_8_6, E13_9, E13_9_3_3, E13_9_3_5 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E11_4_5 } from "../../../risk-and-compliance/handles.ts";
import { CapabilitiesAgent, EhsPolicyDecision, EhsProcessRequest, EhsReportDocument, EhsTrainingRequest } from "../../../shared/owed.ts";
import { E4_3_2 } from "../../../supply-chain/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { EhsEvent } from "../../../../records/types/ehs-event.record.ts";
import { EmergencyPlan } from "../../../../records/types/emergency-plan.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Postmortem } from "../../../../records/types/postmortem.record.ts";

const EhsReportingPeriodEnded = owed("ehs-reporting-period-ended", "trigger", "a schedule with no module yet", "the EHS reporting period ends");
const EhsEventCrossedLine = owed("ehs-event-crossed-line", "trigger", "an event with no module yet", "an EHS event crosses a line");

// APQC PCF 8.0, element 21587, name: "Monitor and manage EHS program"
// APQC PCF 8.0, element 21587, definition: "Managing the performance, costs and benefits of EHS. Measure and report the performance of EHS. Implement plans for emergency response and pollution prevention. Train and educate employees. Provide EHS support."
// Ours, printed from the slots below, name: "Watch over the performance of the health, safety and environment program"
// Ours, printed from the slots below, definition: "Watch over the performance of the health, safety and environment program, so that where the health, safety and environment program falls short is seen while there is still time to act. What was expected is stated by the EHS policy decision and the metric record. What happened is stated by the ehs event record and the metric reading record. How far apart the two are is the EHS report record. Why they differ is stated by the postmortem record. What is done about it is stated by an EHS process request that activity 13.9.3.3 raises and an EHS training request that activity 13.9.3.5 raises. It starts when the EHS reporting period ends or an EHS event crosses a line. It reads the ehs event, metric reading, money summary and obligation records. It is held to the EHS policy record. The capabilities agent performs it. It writes the metric and emergency plan records. It raises an EHS process request and an EHS training request. It compiles EHS report."
export const e13_9_3: Element = {
  id: "13.9.3", level: 3, parent: E13_9,
  pcf_id: 21587,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("watch over", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: EhsEvent, words: "the health, safety and environment program" }, {
    expected: proposed([{ decision: EhsPolicyDecision }, { record: Metric }], TEMPLATE_DRAFT),
    happened: proposed([{ record: EhsEvent }, { record: MetricReading }], TEMPLATE_DRAFT),
    gap: proposed({ record: EhsReportDocument }, TEMPLATE_DRAFT),
    causes: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    answer: proposed([{ request: EhsProcessRequest, raised_by: E13_9_3_3 }, { request: EhsTrainingRequest, raised_by: E13_9_3_5 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: EhsReportDocument, type: "compiled", place: "inside" },
    { record: EhsProcessRequest, type: "stored", place: "inside" },
    { record: EhsTrainingRequest, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: EmergencyPlan, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored", "compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: EhsEvent, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: EhsPolicyDecision, source: E13 }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: EhsReportingPeriodEnded },
    { kind: "event", ref: EhsEventCrossedLine },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E10_4_9,"kind":"input"},{"to":E4_3_2,"kind":"control"},{"to":E11_4_5,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E13_7_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
