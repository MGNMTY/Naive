import { E13_3_2_1_1, E13_3_2_1_2, E13_3_2_2, E13_3_2_2_1 } from "../../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CapabilitiesAgent, QualityEvaluation, QualityEvaluationComputation, QualityPlan } from "../../../../../shared/owed.ts";

// APQC PCF 8.0, element 17488, name: "Assess sample significance"
// APQC PCF 8.0, element 17488, definition: "Assessing the significance of the sample chosen for the test in order to determine whether or not the sample is representative of the larger output or outcome. Determine if the sample meets or does not meet the requirements. Identify the conditions for acceptance, rejection, remediation, and prevention."
// Ours, printed from the slots below, name: "Make the assessment of a sample as a stand-in for everything it was taken from"
// Ours, printed from the slots below, definition: "Make the assessment of a sample as a stand-in for everything it was taken from, so that whether a sample as a stand-in for everything it was taken from is good enough is known from evidence, and something is done about it. What is looked at is stated by the quality plan record and quality evaluation, which task 13.3.2.1.1 computes. It is held against the quality plan record. The evidence is stated by quality evaluation, which task 13.3.2.1.2 computes. What was found is stated by quality evaluation, which task 13.3.2.2.1 computes. Who judges is stated by nothing, because code compares the result with the quality plan, and no person judges it. What is done about it is stated by nothing, because no record says what follows when a sample turns out too small or one-sided. It starts when a sample in the sampling plan falls due or a release is deployed. It reads the quality plan and quality evaluation records. It is held to the quality plan record. The capabilities agent performs it. It computes quality evaluation."
export const e13_3_2_2_1: Element = {
  id: "13.3.2.2.1", level: 5, parent: E13_3_2_2,
  pcf_id: 17488,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: QualityEvaluation, words: "a sample as a stand-in for everything it was taken from" }, {
    of: proposed([{ record: QualityPlan }, { computed: QualityEvaluationComputation, from: E13_3_2_1_1 }], TEMPLATE_DRAFT),
    against: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: QualityEvaluationComputation, from: E13_3_2_1_2 }, TEMPLATE_DRAFT),
    found: proposed({ computed: QualityEvaluationComputation, from: E13_3_2_2_1 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code compares the result with the quality plan, and no person judges it" }, TEMPLATE_DRAFT),
    next: proposed({ none: "no record says what follows when a sample turns out too small or one-sided" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: QualityEvaluation, type: "computed", place: "inside", by: QualityEvaluationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityPlan, place: "inside" },
    { record: QualityEvaluation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: QualityPlan, source: E13_3_2_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
