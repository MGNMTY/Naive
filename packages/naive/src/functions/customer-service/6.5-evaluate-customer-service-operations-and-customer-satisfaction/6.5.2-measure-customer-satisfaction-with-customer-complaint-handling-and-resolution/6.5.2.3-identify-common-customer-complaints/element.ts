import { E6_2_3_5, E6_5_1_3, E6_5_2, E6_5_2_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IssueTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AnswerClusterDecision, AnswerClusterRequestRequest, ComplaintAnalysis, ComplaintAnalysisComputation, CustomerServiceAgent, OneDecisionPerClusterPerRoundControl, QuestionCluster, QuestionClusterComputation } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";

// APQC PCF 8.0, element 11689, name: "Identify common customer complaints"
// APQC PCF 8.0, element 11689, definition: "Determining complaint patterns in order to identify common issues. Document common problems for correction."
// Ours, printed from the slots below, name: "Identify each issue with anything many customers complain about"
// Ours, printed from the slots below, definition: "Identify each issue with anything many customers complain about, so that what has gone wrong with anything many customers complain about is put right, and does not come back. What went wrong is stated by question cluster, which activity 6.5.2.3 computes. Whom it harms, and how badly, is stated by question cluster, which activity 6.5.2.3 computes and the support case record. Why it happened is stated by the support case record and complaint analysis, which activity 6.2.3.5 computes. What puts it right is stated by the answer cluster decision. Who answers for it is stated by a request to answer cluster that activity 6.5.1.3 raises. That it is over is shown by question cluster, which activity 6.5.2.3 computes. It starts when a complaint closes or the review window rolls over. It reads the support case, support policy, complaint analysis and metric records. It is held to the support policy record and the rule that a cluster gets one decision in a round. The customer service agent performs it. It writes the metric reading and decision record records. It records the answer cluster decision. It computes question cluster."
export const e6_5_2_3: Element = {
  id: "6.5.2.3", level: 4, parent: E6_5_2,
  pcf_id: 11689,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.67), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(IssueTemplate, { of: SupportCase, words: "anything many customers complain about" }, {
    what: proposed({ computed: QuestionClusterComputation, from: E6_5_2_3 }, TEMPLATE_DRAFT),
    harmed: proposed([{ computed: QuestionClusterComputation, from: E6_5_2_3 }, { record: SupportCase }], TEMPLATE_DRAFT),
    cause: proposed([{ record: SupportCase }, { computed: ComplaintAnalysisComputation, from: E6_2_3_5 }], TEMPLATE_DRAFT),
    fix: proposed({ decision: AnswerClusterDecision }, TEMPLATE_DRAFT),
    owner: proposed({ request: AnswerClusterRequestRequest, raised_by: E6_5_1_3 }, TEMPLATE_DRAFT),
    closed_when: proposed({ computed: QuestionClusterComputation, from: E6_5_2_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: QuestionCluster, type: "computed", place: "inside", by: QuestionClusterComputation },
    { record: AnswerClusterDecision, type: "stored", place: "inside" },
    { record: MetricReading, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: ComplaintAnalysis, place: "inside" },
    { record: Metric, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: SupportPolicy, source: E6_5_2 },
    { ref: OneDecisionPerClusterPerRoundControl, source: E6_5_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("identify common issues", DEFINITION_CUE, 0.89, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
