import { E13_1_4, E13_1_5, E13_4_1, E13_4_4, E13_7_3, E13_8_6 } from "../../../capabilities/handles.ts";
import { E6, E6_5, E6_5_2_2 } from "../../handles.ts";
import { E3_1_1, E3_3_5, E3_3_6 } from "../../../marketing-and-sales/handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { MetricTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E2_2_2, E2_2_3 } from "../../../products/handles.ts";
import { E11_3_1 } from "../../../risk-and-compliance/handles.ts";
import { E5_1_2 } from "../../../service-delivery/handles.ts";
import { AnswerClusterDecision, ComplaintAnalysis, ComplaintSatisfaction, ComplaintSatisfactionComputation, CustomerServiceAgent, OneDecisionPerClusterPerRoundControl, QuestionCluster, QuestionClusterComputation, ReviewWindowRolled } from "../../../shared/owed.ts";
import { E1_2_8, E1_3_1 } from "../../../strategy/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Consent } from "../../../../records/types/consent.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../records/types/support-policy.record.ts";
import { SurveyResponse } from "../../../../records/types/survey-response.record.ts";
import { Survey } from "../../../../records/types/survey.record.ts";

const ComplaintClosed = owed("complaint-closed", "trigger", "an event with no module yet", "a complaint closes");

// APQC PCF 8.0, element 10402, name: "Measure customer satisfaction with customer- complaint handling and resolution"
// APQC PCF 8.0, element 10402, definition: "Measuring the satisfaction level of customers as pertains to how their complaints are handled and resolved. This process element requires the organization to estimate the customers level of fulfillment with the process reconciling their complaints and towards the objective of ensuring customer retention. The feedback received can be used to develop concepts for new opportunities to boost the level of customer satisfaction."
// Ours, printed from the slots below, name: "Track each metric of satisfaction with the way complaints are handled"
// Ours, printed from the slots below, definition: "Track each metric of satisfaction with the way complaints are handled, so that how satisfaction with the way complaints are handled is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the survey response record and the support case record. It is worked out by the metric record. The latest reading is complaint satisfaction, which activity 6.5.2.2 computes. Later readings are compared with the metric reading record. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when a complaint closes or the review window rolls over. It reads the support case, survey response, support policy, complaint analysis and metric records. It is held to the support policy record and the rule that a cluster gets one decision in a round. The customer service agent performs it. It writes the survey, survey response, consent, metric reading and decision record records. It records the answer cluster decision. It computes complaint satisfaction and question cluster."
export const e6_5_2: Element = {
  id: "6.5.2", level: 3, parent: E6_5,
  pcf_id: 10402,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.47), content: proposed("track", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: SurveyResponse, words: "satisfaction with the way complaints are handled" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed([{ record: SurveyResponse }, { record: SupportCase }], TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ computed: ComplaintSatisfactionComputation, from: E6_5_2_2 }, TEMPLATE_DRAFT),
    baseline: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Survey, type: "stored", place: "inside" },
    { record: SurveyResponse, type: "stored", place: "inside" },
    { record: ComplaintSatisfaction, type: "computed", place: "inside", by: ComplaintSatisfactionComputation },
    { record: QuestionCluster, type: "computed", place: "inside", by: QuestionClusterComputation },
    { record: AnswerClusterDecision, type: "stored", place: "inside" },
    { record: Consent, type: "stored", place: "inside" },
    { record: MetricReading, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SurveyResponse, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: ComplaintAnalysis, place: "inside" },
    { record: Metric, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: SupportPolicy, source: E6 },
    { ref: OneDecisionPerClusterPerRoundControl, source: E6 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ComplaintClosed },
    { kind: "schedule", ref: ReviewWindowRolled },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to estimate the customers level of fulfillment with the process reconciling their complaints and towards the objective of ensuring customer retention", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: proposed([{"to":E1_2_8,"kind":"input"},{"to":E3_3_5,"kind":"input"},{"to":E3_3_6,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E3_1_1,"kind":"input"},{"to":E5_1_2,"kind":"input"},{"to":E13_1_4,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_4_4,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E2_2_2,"kind":"input"},{"to":E2_2_3,"kind":"input"},{"to":E11_3_1,"kind":"input"}], PAIRWISE_ARROWS, 0.98),
};
