import { E7_3_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CompetenceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent } from "../../../../shared/owed.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Skill } from "../../../../../records/types/skill.record.ts";
import { TrainingPlan } from "../../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../../records/types/training-record.record.ts";
import { PerformanceReview } from "../../../../../records/types/performance-review.record.ts";

// APQC PCF 8.0, element 17051, name: "Manage employee skill and competency development"
// APQC PCF 8.0, element 17051, definition: "Administering the development of employee skills. Conduct training, coaching and mentoring, job-rotation and cross training, lateral moves, etc. Maintain records of employee skills and competencies."
// Ours, printed from the slots below, name: "Develop each competence of each person in their job"
// Ours, printed from the slots below, definition: "Develop each competence of each person in their job, so that the business knows what each person in their job can be relied on to do, what must be bought or learned, and what others cannot easily copy. The one who has the ability is stated by the skill record. The result it reaches is stated by the performance review record. It has been shown by the training record. What keeps others from copying it is stated by nothing, because no record says what keeps others from copying what one person can do. It rests on the training plan record. It is kept up by the training plan record. It starts when a review names a development need or the team plan names a successor. It reads the people, skill and performance review records. It is held to the decision rights record. The human capital agent performs it. It writes the training plan record."
export const e7_3_3_3: Element = {
  id: "7.3.3.3", level: 4, parent: E7_3_3,
  pcf_id: 17051,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("develop", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CompetenceTemplate, { of: Skill, words: "each person in their job" }, {
    holder: proposed({ record: Skill }, TEMPLATE_DRAFT),
    result: proposed({ record: PerformanceReview }, TEMPLATE_DRAFT),
    proof: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    hard_to_copy: proposed({ none: "no record says what keeps others from copying what one person can do" }, TEMPLATE_DRAFT),
    rests_on: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    upkeep: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Skill, place: "inside" },
    { record: PerformanceReview, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
