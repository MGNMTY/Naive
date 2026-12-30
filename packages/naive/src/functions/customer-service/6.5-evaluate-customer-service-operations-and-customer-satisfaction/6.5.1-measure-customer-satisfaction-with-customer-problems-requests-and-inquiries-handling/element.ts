import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_1_4, E13_1_5, E13_4_1, E13_4_4, E13_8_10, E13_8_11, E13_8_6 } from "../../../capabilities/handles.ts";
import { E6, E6_5, E6_5_1_2 } from "../../handles.ts";
import { E8_7_2 } from "../../../it/handles.ts";
import { E3_1_1, E3_3_5 } from "../../../marketing-and-sales/handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { MetricTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_1_2 } from "../../../service-delivery/handles.ts";
import { AnswerClusterDecision, AnswerClusterRequestRequest, CustomerServiceAgent, HandlingSatisfaction, HandlingSatisfactionComputation, OneDecisionPerClusterPerRoundControl, QuestionCluster, QuestionClusterComputation } from "../../../shared/owed.ts";
import { E1_2_7, E1_2_8, E1_3_1, E1_3_7 } from "../../../strategy/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../records/types/support-policy.record.ts";
import { SurveyResponse } from "../../../../records/types/survey-response.record.ts";
import { Survey } from "../../../../records/types/survey.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const SupportCaseClosed = owed("support-case-closed", "trigger", "an event with no module yet", "a support case closes");
const WeeklyContactReviewDue = owed("weekly-contact-review-due", "trigger", "a schedule with no module yet", "the review window rolls over and the weekly contact review is due");
const QuestionClusterCrossedLine = owed("question-cluster-crossed-line", "trigger", "an event with no module yet", "a question cluster crosses the line for a frequent question");

// APQC PCF 8.0, element 10401, name: "Measure customer satisfaction with customer problems, requests, and inquiries handling"
// APQC PCF 8.0, element 10401, definition: "Calculating satisfaction levels of customers by effectively evaluating the process of handling requests/inquiries of customers. Effectively calculate the performance of customer-requests/inquiries handling and resolution. Obtain information regarding requests/inquiries handling and resolution through customer feedback. Use it to explore new ideas and opportunities for enhanced customer requests/inquiries handling and resolution process."
// Ours, printed from the slots below, name: "Track each metric of satisfaction with the answers customers get"
// Ours, printed from the slots below, definition: "Track each metric of satisfaction with the answers customers get, so that how satisfaction with the answers customers get is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the survey response record and the support case record. It is worked out by the metric record. The latest reading is handling satisfaction, which activity 6.5.1.2 computes. Later readings are compared with the metric reading record. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when a support case closes, the review window rolls over and the weekly contact review is due or a question cluster crosses the line for a frequent question. It reads the support case, survey response, support policy, knowledge article, product, relationship, metric and decision record records. It is held to the support policy and publication policy records and the rule that a cluster gets one decision in a round. The customer service agent performs it. It writes the survey, survey response, metric reading, decision record and request records. It records the answer cluster decision. It raises a request to answer cluster. It computes handling satisfaction and question cluster."
export const e6_5_1: Element = {
  id: "6.5.1", level: 3, parent: E6_5,
  pcf_id: 10401,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.66), content: proposed("track", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: SurveyResponse, words: "satisfaction with the answers customers get" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed([{ record: SurveyResponse }, { record: SupportCase }], TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ computed: HandlingSatisfactionComputation, from: E6_5_1_2 }, TEMPLATE_DRAFT),
    baseline: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Survey, type: "stored", place: "inside" },
    { record: SurveyResponse, type: "stored", place: "inside" },
    { record: HandlingSatisfaction, type: "computed", place: "inside", by: HandlingSatisfactionComputation },
    { record: QuestionCluster, type: "computed", place: "inside", by: QuestionClusterComputation },
    { record: AnswerClusterDecision, type: "stored", place: "inside" },
    { record: AnswerClusterRequestRequest, type: "stored", place: "inside" },
    { record: MetricReading, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SurveyResponse, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: KnowledgeArticle, place: "inside" },
    { record: Product, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Metric, place: "inside" },
    { record: DecisionRecord, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: SupportPolicy, source: E6 },
    { ref: OneDecisionPerClusterPerRoundControl, source: E6 },
    { ref: PublicationPolicy, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: SupportCaseClosed },
    { kind: "schedule", ref: WeeklyContactReviewDue },
    { kind: "event", ref: QuestionClusterCrossedLine },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to explore new ideas and opportunities for enhanced customer requests / inquiries handling and resolution process", DEFINITION_CUE, 1),
  arrows: proposed([{"to":E1_2_8,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E3_3_5,"kind":"input"},{"to":E5_1_2,"kind":"input"},{"to":E8_7_2,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_4_4,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E13_1_4,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E1_3_7,"kind":"input"},{"to":E3_1_1,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};
