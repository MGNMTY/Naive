import { E7_3_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { TrainingPlan } from "../../../../../records/types/training-plan.record.ts";
import { CareerPlan } from "../../../../../records/types/career-plan.record.ts";
import { PerformanceReview } from "../../../../../records/types/performance-review.record.ts";

// APQC PCF 8.0, element 10488, name: "Develop employee career plans and career paths"
// APQC PCF 8.0, element 10488, definition: "Designing a future career path for the employees that encourages them to explore and gather information."
// Ours, printed from the slots below, name: "Draw up the plan for each person's career"
// Ours, printed from the slots below, definition: "Draw up the plan for each person's career, so that those who work on each person's career reach one result by a date, and each knows their part. The result it is meant to reach is stated by the performance review record and the team plan record. The work that gets there is stated by the training plan record. Who does each part is stated by the training plan record. By when each part is done is stated by the training plan record. The money and hours it may use are stated by the training plan record. What it takes for granted is stated by nothing, because no record says what a career plan takes for granted. Whether it is on course is seen from the performance review record. It is approved only by the decision rights record. It starts when a review names a development need or the team plan names a successor. It reads the people, team plan and performance review records. It is held to the decision rights record. The human capital agent performs it. It writes the training plan and career plan records."
export const e7_3_3_2: Element = {
  id: "7.3.3.2", level: 4, parent: E7_3_3,
  pcf_id: 10488,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: People, words: "each person's career" }, {
    result: proposed([{ record: PerformanceReview }, { record: TeamPlan }], TEMPLATE_DRAFT),
    work: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    who: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    cost: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what a career plan takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: PerformanceReview }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: TrainingPlan, type: "stored", place: "inside" },
    { record: CareerPlan, type: "stored", place: "inside" },
  ],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: PerformanceReview, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
