import { E7_3_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { TrainingPlan } from "../../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../../records/types/training-record.record.ts";
import { SuccessionPlan } from "../../../../../records/types/succession-plan.record.ts";

// APQC PCF 8.0, element 21701, name: "Establish succession plans"
// APQC PCF 8.0, element 21701, definition: "Establishing plans to ensure continuity in critical roles by identifying potential successors and preparing them for future leadership or specialist positions."
// Ours, printed from the slots below, name: "Set the plan for getting successors ready for key roles"
// Ours, printed from the slots below, definition: "Set the plan for getting successors ready for key roles, so that those who work on getting successors ready for key roles reach one result by a date, and each knows their part. The result it is meant to reach is stated by the team plan record. The work that gets there is stated by the training plan record. Who does each part is stated by the training plan record. By when each part is done is stated by the training plan record. The money and hours it may use are stated by the training plan record. What it takes for granted is stated by nothing, because no record says what the plan for successors takes for granted. Whether it is on course is seen from the training record. It is approved only by the decision rights record. It starts when a review names a development need or the team plan names a successor. It reads the team plan and people records. It is held to the decision rights record. The human capital agent performs it. It writes the training plan and succession plan records."
export const e7_3_3_4: Element = {
  id: "7.3.3.4", level: 4, parent: E7_3_3,
  pcf_id: 21701,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: TrainingPlan, words: "getting successors ready for key roles" }, {
    result: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    work: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    who: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    cost: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what the plan for successors takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: TrainingPlan, type: "stored", place: "inside" },
    { record: SuccessionPlan, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure continuity in critical roles by identifying potential successors", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
