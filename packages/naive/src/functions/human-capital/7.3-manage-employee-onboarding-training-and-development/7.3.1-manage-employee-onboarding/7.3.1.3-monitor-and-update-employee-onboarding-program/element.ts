import { E7_3_1, E7_3_1_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent, OnboardingProgress, OnboardingProgressComputation } from "../../../../shared/owed.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { TrainingPlan } from "../../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../../records/types/training-record.record.ts";

// APQC PCF 8.0, element 11243, name: "Monitor and update employee onboarding program"
// APQC PCF 8.0, element 11243, definition: "Assessing the performance and effectiveness of employee on-boarding program. Examine the performance of on-boarding program through feedback and reviews from the new employees. Create web and written forms. Obtain information through face-to-face discussions."
// Ours, printed from the slots below, name: "Track and improve the performance of the way new people are brought in"
// Ours, printed from the slots below, definition: "Track and improve the performance of the way new people are brought in, so that where the way new people are brought in falls short is seen while there is still time to act. What was expected is stated by the training plan record. What happened is stated by the training record. How far apart the two are is onboarding progress, which activity 7.3.1.3 computes. Why they differ is stated by nothing, because no record says why bringing in a new person went slowly. What is done about it is stated by the training plan record. It starts when the training plan record is written, the training record record is written or the people record is written. It reads the training plan, training record and people records. It is held to the delegation and decision rights records. The human capital agent performs it. It computes onboarding progress."
export const e7_3_1_3: Element = {
  id: "7.3.1.3", level: 4, parent: E7_3_1,
  pcf_id: 11243,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.64), content: proposed("track and improve", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: TrainingPlan, words: "the way new people are brought in" }, {
    expected: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    happened: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    gap: proposed({ computed: OnboardingProgressComputation, from: E7_3_1_3 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why bringing in a new person went slowly" }, TEMPLATE_DRAFT),
    answer: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OnboardingProgress, type: "computed", place: "inside", by: OnboardingProgressComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TrainingPlan, place: "inside" },
    { record: TrainingRecord, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
