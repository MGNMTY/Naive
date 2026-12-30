import { E6_2_3_5, E6_5_2, E6_5_2_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate, IdeaTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ComplaintAnalysis, ComplaintAnalysisComputation, ComplaintSatisfaction, ComplaintSatisfactionComputation, CustomerServiceAgent } from "../../../../shared/owed.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";
import { SurveyResponse } from "../../../../../records/types/survey-response.record.ts";

// APQC PCF 8.0, element 11237, name: "Analyze customer complaint data and identify improvement opportunities"
// APQC PCF 8.0, element 11237, definition: "Examining the information obtained through handling and resolving complaints for development/improvement opportunities. Categorize the customer complaints data on the basis of speed, accuracy, courtesy, price, product choice, availability, hours, location, etc. Determine complaint patterns in order to diagnose areas needing enhancement."
// Ours, printed from the slots below, name: "Make the assessment of complaint handling in the eyes of customers"
// Ours, printed from the slots below, definition: "Make the assessment of complaint handling in the eyes of customers, so that whether complaint handling in the eyes of customers is good enough is known from evidence, and something is done about it. What is looked at is stated by the support case record and the survey response record. It is held against the support policy record and the metric record. The evidence is stated by the survey response record and complaint analysis, which activity 6.2.3.5 computes. What was found is stated by complaint satisfaction, which activity 6.5.2.2 computes. Who judges is stated by nothing, because code works the figures out and nobody is named to judge them. What is done about it is stated by nothing, because no record says what follows when customers rate complaint handling low. Its other object is each idea for handling complaints better, so that a good idea for handling complaints better is not lost, and a weak one is dropped early. The thing itself is stated by nothing, because no record holds an idea for a better way to handle complaints. Who had it is stated by the survey response record. The need it would meet is stated by complaint analysis, which activity 6.2.3.5 computes and complaint satisfaction, which activity 6.5.2.2 computes. What it could be worth is stated by complaint satisfaction, which activity 6.5.2.2 computes. The cheapest way to find out is stated by nothing, because no record says how to try a better way out first. Whether it is taken up, kept or dropped is stated by nothing, because no record says which ideas were taken up. It starts when the survey response record is written. It reads the survey response, support case, complaint analysis and metric records. It is held to the support policy record and the rule that a cluster gets one decision in a round. The customer service agent performs it. It writes the metric reading record. It computes complaint satisfaction."
export const e6_5_2_2: Element = {
  id: "6.5.2.2", level: 4, parent: E6_5_2,
  pcf_id: 11237,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: SurveyResponse, words: "complaint handling in the eyes of customers" }, {
    of: proposed([{ record: SupportCase }, { record: SurveyResponse }], TEMPLATE_DRAFT),
    against: proposed([{ record: SupportPolicy }, { record: Metric }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: SurveyResponse }, { computed: ComplaintAnalysisComputation, from: E6_2_3_5 }], TEMPLATE_DRAFT),
    found: proposed({ computed: ComplaintSatisfactionComputation, from: E6_5_2_2 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code works the figures out and nobody is named to judge them" }, TEMPLATE_DRAFT),
    next: proposed({ none: "no record says what follows when customers rate complaint handling low" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(IdeaTemplate, { of: ComplaintAnalysis, words: "handling complaints better" }, {
      what: proposed({ none: "no record holds an idea for a better way to handle complaints" }, TEMPLATE_DRAFT),
      from: proposed({ record: SurveyResponse }, TEMPLATE_DRAFT),
      need: proposed([{ computed: ComplaintAnalysisComputation, from: E6_2_3_5 }, { computed: ComplaintSatisfactionComputation, from: E6_5_2_2 }], TEMPLATE_DRAFT),
      worth: proposed({ computed: ComplaintSatisfactionComputation, from: E6_5_2_2 }, TEMPLATE_DRAFT),
      test: proposed({ none: "no record says how to try a better way out first" }, TEMPLATE_DRAFT),
      fate: proposed({ none: "no record says which ideas were taken up" }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ComplaintSatisfaction, type: "computed", place: "inside", by: ComplaintSatisfactionComputation },
    { record: MetricReading, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SurveyResponse, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: ComplaintAnalysis, place: "inside" },
    { record: Metric, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("diagnose areas needing enhancement", DEFINITION_CUE, 0.88, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
