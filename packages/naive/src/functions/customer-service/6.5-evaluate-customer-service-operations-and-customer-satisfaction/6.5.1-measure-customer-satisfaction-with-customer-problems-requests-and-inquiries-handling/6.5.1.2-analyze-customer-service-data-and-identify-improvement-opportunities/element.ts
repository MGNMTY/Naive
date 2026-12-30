import { E6_5_1, E6_5_1_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate, IdeaTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AnswerClusterDecision, CustomerServiceAgent, HandlingSatisfaction, HandlingSatisfactionComputation, OneDecisionPerClusterPerRoundControl, QuestionCluster, QuestionClusterComputation } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";
import { SurveyResponse } from "../../../../../records/types/survey-response.record.ts";

// APQC PCF 8.0, element 11688, name: "Analyze customer service data and identify improvement opportunities"
// APQC PCF 8.0, element 11688, definition: "Reviewing customer service feedback to identify areas in which improvements can be made. Engage with management to discuss issues."
// Ours, printed from the slots below, name: "Make the assessment of the help given to customers"
// Ours, printed from the slots below, definition: "Make the assessment of the help given to customers, so that whether the help given to customers is good enough is known from evidence, and something is done about it. What is looked at is stated by the support case record. It is held against the support policy record and the metric record. The evidence is stated by the support case record and the survey response record. What was found is stated by handling satisfaction, which activity 6.5.1.2 computes and question cluster, which activity 6.5.1.2 computes. Who judges is stated by nothing, because code works the figures out and nobody is named to judge them. What is done about it is stated by the answer cluster decision. Its other object is each idea for sparing customers a question they keep asking, so that a good idea for sparing customers a question they keep asking is not lost, and a weak one is dropped early. The thing itself is stated by the answer cluster decision. Who had it is stated by question cluster, which activity 6.5.1.2 computes. The need it would meet is stated by question cluster, which activity 6.5.1.2 computes. What it could be worth is stated by question cluster, which activity 6.5.1.2 computes. The cheapest way to find out is stated by nothing, because no record says how to try an answer out first. Whether it is taken up, kept or dropped is stated by the answer cluster decision. It starts when the survey response record is written. It reads the support case, survey response, support policy, knowledge article, product and metric records. It is held to the support policy record and the rule that a cluster gets one decision in a round. The customer service agent performs it. It writes the metric reading and decision record records. It records the answer cluster decision. It computes handling satisfaction and question cluster."
export const e6_5_1_2: Element = {
  id: "6.5.1.2", level: 4, parent: E6_5_1,
  pcf_id: 11688,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.46), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: SupportCase, words: "the help given to customers" }, {
    of: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    against: proposed([{ record: SupportPolicy }, { record: Metric }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: SupportCase }, { record: SurveyResponse }], TEMPLATE_DRAFT),
    found: proposed([{ computed: HandlingSatisfactionComputation, from: E6_5_1_2 }, { computed: QuestionClusterComputation, from: E6_5_1_2 }], TEMPLATE_DRAFT),
    by: proposed({ none: "code works the figures out and nobody is named to judge them" }, TEMPLATE_DRAFT),
    next: proposed({ decision: AnswerClusterDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(IdeaTemplate, { of: AnswerClusterDecision, words: "sparing customers a question they keep asking" }, {
      what: proposed({ decision: AnswerClusterDecision }, TEMPLATE_DRAFT),
      from: proposed({ computed: QuestionClusterComputation, from: E6_5_1_2 }, TEMPLATE_DRAFT),
      need: proposed({ computed: QuestionClusterComputation, from: E6_5_1_2 }, TEMPLATE_DRAFT),
      worth: proposed({ computed: QuestionClusterComputation, from: E6_5_1_2 }, TEMPLATE_DRAFT),
      test: proposed({ none: "no record says how to try an answer out first" }, TEMPLATE_DRAFT),
      fate: proposed({ decision: AnswerClusterDecision }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: HandlingSatisfaction, type: "computed", place: "inside", by: HandlingSatisfactionComputation },
    { record: QuestionCluster, type: "computed", place: "inside", by: QuestionClusterComputation },
    { record: AnswerClusterDecision, type: "stored", place: "inside" },
    { record: MetricReading, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SurveyResponse, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: KnowledgeArticle, place: "inside" },
    { record: Product, place: "inside" },
    { record: Metric, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: SupportPolicy, source: E6_5_1 },
    { ref: OneDecisionPerClusterPerRoundControl, source: E6_5_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to identify areas in which improvements can be made", DEFINITION_CUE, 0.96, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
