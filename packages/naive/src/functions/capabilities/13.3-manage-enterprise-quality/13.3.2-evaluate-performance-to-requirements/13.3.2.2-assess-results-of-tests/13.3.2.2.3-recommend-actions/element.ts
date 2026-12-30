import { E13_3_2_2, E13_3_2_2_2 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { IdeaTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CapabilitiesAgent, DispositionDecision, QualityEvaluation, QualityEvaluationComputation } from "../../../../../shared/owed.ts";
import { Bug } from "../../../../../../records/types/bug.record.ts";
import { PerformanceAssessment } from "../../../../../../records/types/performance-assessment.record.ts";
import { SupportCase } from "../../../../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 17490, name: "Recommend actions"
// APQC PCF 8.0, element 17490, definition: "Recommending measures for improvement. Assess the summarized results to identify areas which can be improved. Suggest actions to management for improving the quality plan basis on the results of the tests."
// Ours, printed from the slots below, name: "Propose each idea for putting right a failed quality test"
// Ours, printed from the slots below, definition: "Propose each idea for putting right a failed quality test, so that a good idea for putting right a failed quality test is not lost, and a weak one is dropped early. The thing itself is stated by the disposition of a test result decision. Who had it is stated by the disposition of a test result decision. The need it would meet is stated by quality evaluation, which task 13.3.2.2.2 computes, the support case record and the bug record. What it could be worth is stated by nothing, because no record says what putting a failed test right is worth. The cheapest way to find out is stated by nothing, because no record says how a proposed answer is tried out cheaply. Whether it is taken up, kept or dropped is stated by the disposition of a test result decision. It starts when the performance assessment record is written or the quality evaluation record is written. It reads the performance assessment, quality evaluation, bug and support case records. It is held to the quality characteristic and quality plan records. The capabilities agent performs it. It records the disposition of a test result decision."
export const e13_3_2_2_3: Element = {
  id: "13.3.2.2.3", level: 5, parent: E13_3_2_2,
  pcf_id: 17490,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.43), content: proposed("propose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IdeaTemplate, { of: DispositionDecision, words: "putting right a failed quality test" }, {
    what: proposed({ decision: DispositionDecision }, TEMPLATE_DRAFT),
    from: proposed({ decision: DispositionDecision }, TEMPLATE_DRAFT),
    need: proposed([{ computed: QualityEvaluationComputation, from: E13_3_2_2_2 }, { record: SupportCase }, { record: Bug }], TEMPLATE_DRAFT),
    worth: proposed({ none: "no record says what putting a failed test right is worth" }, TEMPLATE_DRAFT),
    test: proposed({ none: "no record says how a proposed answer is tried out cheaply" }, TEMPLATE_DRAFT),
    fate: proposed({ decision: DispositionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DispositionDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PerformanceAssessment, place: "inside" },
    { record: QualityEvaluation, place: "inside" },
    { record: Bug, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to identify areas which can be improved", DEFINITION_CUE, 0.91, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
