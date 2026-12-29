import { BUSINESS } from "../../../../core/element-id.ts";
import { E7_3 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { PlanTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { HumanCapitalAgent } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Skill } from "../../../../records/types/skill.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../records/types/training-record.record.ts";
import { CareerPlan } from "../../../../records/types/career-plan.record.ts";
import { PerformanceReview } from "../../../../records/types/performance-review.record.ts";
import { SuccessionPlan } from "../../../../records/types/succession-plan.record.ts";

const DevelopmentNeedNamed = owed("development-need-named", "trigger", "an event with no module yet", "a review names a development need");
const SuccessorNamed = owed("successor-named", "trigger", "an event with no module yet", "the team plan names a successor");

// APQC PCF 8.0, element 10472, name: "Manage employee career development"
// APQC PCF 8.0, element 10472, definition: "Establishing employee development guidelines. Lay out career paths and plans for individual employees. Manage the development of their skills to enhance their skills, ability, and knowledge."
// Ours, printed from the slots below, name: "Manage the plan for each person's growth in skills and career"
// Ours, printed from the slots below, definition: "Manage the plan for each person's growth in skills and career, so that those who work on each person's growth in skills and career reach one result by a date, and each knows their part. The result it is meant to reach is stated by the performance review record and the team plan record. The work that gets there is stated by the training plan record. Who does each part is stated by the training plan record. By when each part is done is stated by the training plan record. The money and hours it may use are stated by the training plan record and the budget record. What it takes for granted is stated by nothing, because no record says what the plan for growth takes for granted. Whether it is on course is seen from the training record. It is approved only by the decision rights record. It starts when a review names a development need or the team plan names a successor. It reads the people, skill, team plan, performance review and budget records. It is held to the decision rights record. The human capital agent performs it. It writes the training plan, career plan and succession plan records."
export const e7_3_3: Element = {
  id: "7.3.3", level: 3, parent: E7_3,
  pcf_id: 10472,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.6), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: TrainingPlan, words: "each person's growth in skills and career" }, {
    result: proposed([{ record: PerformanceReview }, { record: TeamPlan }], TEMPLATE_DRAFT),
    work: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    who: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    cost: proposed([{ record: TrainingPlan }, { record: Budget }], TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what the plan for growth takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: TrainingPlan, type: "stored", place: "inside" },
    { record: CareerPlan, type: "stored", place: "inside" },
    { record: SuccessionPlan, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Skill, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: PerformanceReview, place: "inside" },
    { record: Budget, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: DevelopmentNeedNamed },
    { kind: "event", ref: SuccessorNamed },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to enhance their skills , ability , and knowledge", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};
