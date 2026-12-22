// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E6, E6_5_1_2, E6_5_2_2, E6_5_3_4, E6_5_4_2, E6_5_5 } from "./handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, MetricTemplate } from "../../metamodel/head-nouns.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { Recall } from "../../../records/types/recall.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { SurveyResponse } from "../../../records/types/survey-response.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ComplaintSatisfactionComputation = owed("complaint-satisfaction", "computation", "a computation with no module yet");
const HandlingSatisfactionComputation = owed("handling-satisfaction", "computation", "a computation with no module yet");
const ProductSatisfactionComputation = owed("product-satisfaction", "computation", "a computation with no module yet");
const RecallPerformanceComputation = owed("recall-performance", "computation", "a computation with no module yet");
const WarrantyPerformanceComputation = owed("warranty-performance", "computation", "a computation with no module yet");
const AnswerClusterDecision = owed("answer-cluster", "decision", "a decision kind with no module yet", "answer cluster");
const WarrantyChangeDecision = owed("warranty-change", "decision", "a decision kind with no module yet", "warranty change");

// APQC PCF 8.0, element 20595, name: "Evaluate customer service operations and customer satisfaction"
// APQC PCF 8.0, element 20595, definition: "Calculating and assessing the operational activities of the customer service function. Evaluation is achieved through the customer requests/inquiries handling process, the customer complaint handling process, and product and services quality. Examine activities to ensure high levels of customer service."
// Ours, printed from the slots below, name: "Make the assessment of the work of customer service"
// Ours, printed from the slots below, definition: "Make the assessment of the work of customer service, so that whether the work of customer service is good enough is known from evidence, and something is done about it. What is looked at is stated by the support case record and the recall record. It is held against the support policy record and the metric record. The evidence is stated by the support case record and the survey response record. What was found is stated by handling satisfaction, which activity 6.5.1.2 computes, complaint satisfaction, which activity 6.5.2.2 computes, warranty performance, which activity 6.5.4.2 computes and recall performance, which process 6.5.5 computes. Who judges is stated by nothing, because code works the figures out and nobody is named to judge them. What is done about it is stated by the answer cluster decision and the warranty change decision. Its other object is each metric of customer satisfaction, so that how customer satisfaction is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the survey response record. It is worked out by the metric record. The latest reading is handling satisfaction, which activity 6.5.1.2 computes, complaint satisfaction, which activity 6.5.2.2 computes and product satisfaction, which activity 6.5.3.4 computes. Later readings are compared with the metric reading record. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when a support case closes, the review window rolls over and the weekly contact review is due, a question cluster crosses the line for a frequent question, a complaint closes, a sale passes the survey delay, the review window rolls over, a period ends, a warranty claim fails a fraud rule or a recall closes. It reads the help article, support policy, complaint analysis, bug, relationship, product, supplier, recall and recall effectiveness records. It is held to the support policy, consent, publication policy and decision rights records and the rule that a cluster gets one decision in a round. The customer service agent performs it. It writes the survey, survey response and support case records. It records the answer cluster and warranty change decisions. It raises a request to answer cluster and a product feedback request. It computes handling satisfaction, complaint satisfaction, question cluster, product satisfaction, warranty performance and recall performance. It compiles warranty report."
export const e6_5: Element = {
  id: "6.5", level: 2, parent: E6,
  pcf_id: 20595,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: SupportCase, words: "the work of customer service" }, {
    of: proposed([{ record: SupportCase }, { record: Recall }], TEMPLATE_DRAFT),
    against: proposed([{ record: SupportPolicy }, { record: Metric }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: SupportCase }, { record: SurveyResponse }], TEMPLATE_DRAFT),
    found: proposed([{ computed: HandlingSatisfactionComputation, from: E6_5_1_2 }, { computed: ComplaintSatisfactionComputation, from: E6_5_2_2 }, { computed: WarrantyPerformanceComputation, from: E6_5_4_2 }, { computed: RecallPerformanceComputation, from: E6_5_5 }], TEMPLATE_DRAFT),
    by: proposed({ none: "code works the figures out and nobody is named to judge them" }, TEMPLATE_DRAFT),
    next: proposed([{ decision: AnswerClusterDecision }, { decision: WarrantyChangeDecision }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(MetricTemplate, { of: SurveyResponse, words: "customer satisfaction" }, {
      question: proposed({ record: Metric }, TEMPLATE_DRAFT),
      measured: proposed({ record: SurveyResponse }, TEMPLATE_DRAFT),
      calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
      latest: proposed([{ computed: HandlingSatisfactionComputation, from: E6_5_1_2 }, { computed: ComplaintSatisfactionComputation, from: E6_5_2_2 }, { computed: ProductSatisfactionComputation, from: E6_5_3_4 }], TEMPLATE_DRAFT),
      baseline: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
      target: proposed({ record: Metric }, TEMPLATE_DRAFT),
      owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure high levels of customer service", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
