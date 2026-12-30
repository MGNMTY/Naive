import { E6_2_3, E6_2_3_5 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AnswerClusterDecision, ComplaintAnalysis, ComplaintAnalysisComputation, CustomerServiceAgent, InternationalComplaintsHandlingStandardControl, RedressDecision } from "../../../../shared/owed.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";

// APQC PCF 8.0, element 19072, name: "Analyze customer complaints and response/redressal"
// APQC PCF 8.0, element 19072, definition: "Analyzing complaint logs to provide input for continuous service improvement and customer profiling."
// Ours, printed from the slots below, name: "Make the assessment of the way complaints are put right"
// Ours, printed from the slots below, definition: "Make the assessment of the way complaints are put right, so that whether the way complaints are put right is good enough is known from evidence, and something is done about it. What is looked at is stated by the support case record and the redress decision. It is held against the support policy record. The evidence is stated by the support case record. What was found is stated by complaint analysis, which activity 6.2.3.5 computes. Who judges is stated by nothing, because code works the figures out and nobody is named to judge them. What is done about it is stated by the answer cluster decision. It starts when the support case record is written or the redress decision is taken. It reads the support case, redress and metric records. It is held to the international complaints handling standard record. The customer service agent performs it. It writes the metric reading record. It computes complaint analysis."
export const e6_2_3_5: Element = {
  id: "6.2.3.5", level: 4, parent: E6_2_3,
  pcf_id: 19072,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.39), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: RedressDecision, words: "the way complaints are put right" }, {
    of: proposed([{ record: SupportCase }, { decision: RedressDecision }], TEMPLATE_DRAFT),
    against: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    evidence: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    found: proposed({ computed: ComplaintAnalysisComputation, from: E6_2_3_5 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code works the figures out and nobody is named to judge them" }, TEMPLATE_DRAFT),
    next: proposed({ decision: AnswerClusterDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ComplaintAnalysis, type: "computed", place: "inside", by: ComplaintAnalysisComputation },
    { record: MetricReading, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: RedressDecision, place: "inside" },
    { record: Metric, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: InternationalComplaintsHandlingStandardControl, source: E6_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to provide input for continuous service improvement and customer profiling", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
