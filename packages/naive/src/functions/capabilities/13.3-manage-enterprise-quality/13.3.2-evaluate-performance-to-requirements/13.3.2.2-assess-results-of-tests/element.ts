import { E13_3_2, E13_3_2_1_2, E13_3_2_2_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, DispositionDecision, QualityEvaluation, QualityEvaluationComputation, QualityPlan } from "../../../../shared/owed.ts";
import { Bug } from "../../../../../records/types/bug.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 17487, name: "Assess results of tests"
// APQC PCF 8.0, element 17487, definition: "Assessing the significance of the sample. Summarize the results of the test. Recommend improvement actions. Decide what steps to take next."
// Ours, printed from the slots below, name: "Make the assessment of the outcome of a round of quality tests"
// Ours, printed from the slots below, definition: "Make the assessment of the outcome of a round of quality tests, so that whether the outcome of a round of quality tests is good enough is known from evidence, and something is done about it. What is looked at is stated by quality evaluation, which task 13.3.2.1.2 computes. It is held against the quality plan record. The evidence is stated by quality evaluation, which task 13.3.2.1.2 computes, the bug record and the support case record. What was found is stated by quality evaluation, which task 13.3.2.2.2 computes. Who judges is stated by the decision rights record. What is done about it is stated by the disposition of a test result decision. It starts when a sample in the sampling plan falls due or a release is deployed. It reads the quality plan, quality evaluation, bug and support case records. It is held to the quality plan record. The capabilities agent performs it. It records the disposition of a test result decision. It computes quality evaluation."
export const e13_3_2_2: Element = {
  id: "13.3.2.2", level: 4, parent: E13_3_2,
  pcf_id: 17487,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: QualityEvaluation, words: "the outcome of a round of quality tests" }, {
    of: proposed({ computed: QualityEvaluationComputation, from: E13_3_2_1_2 }, TEMPLATE_DRAFT),
    against: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    evidence: proposed([{ computed: QualityEvaluationComputation, from: E13_3_2_1_2 }, { record: Bug }, { record: SupportCase }], TEMPLATE_DRAFT),
    found: proposed({ computed: QualityEvaluationComputation, from: E13_3_2_2_2 }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ decision: DispositionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: QualityEvaluation, type: "computed", place: "inside", by: QualityEvaluationComputation },
    { record: DispositionDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityPlan, place: "inside" },
    { record: QualityEvaluation, place: "inside" },
    { record: Bug, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: QualityPlan, source: E13_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
