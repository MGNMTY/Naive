import { E7_1_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { TrainingPlan } from "../../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../../records/types/training-record.record.ts";

// APQC PCF 8.0, element 10426, name: "Develop succession plan"
// APQC PCF 8.0, element 10426, definition: "Creating and implementing the plan for continuation of key positions within the organization. Identify internal people with the potential to fill key business leadership positions. Provide critical development experiences to employees who can move into important roles. Engage leaders to support the development of high-potential leaders."
// Ours, printed from the slots below, name: "Develop the plan for who takes over each key role"
// Ours, printed from the slots below, definition: "Develop the plan for who takes over each key role, so that those who work on who takes over each key role reach one result by a date, and each knows their part. The result it is meant to reach is stated by the team plan record. The work that gets there is stated by the training plan record. Who does each part is stated by the team plan record. By when each part is done is stated by the training plan record. The money and hours it may use are stated by the training plan record. What it takes for granted is stated by nothing, because no record says what the plan for who takes over takes for granted. Whether it is on course is seen from the training record. It is approved only by the decision rights record. It starts when the team plan is accepted or Strategy decides an organizational design. It reads the team plan and people records. It is held to the decision rights, delegation and internal terms records. The human capital agent performs it. It writes the team plan record."
export const e7_1_2_3: Element = {
  id: "7.1.2.3", level: 4, parent: E7_1_2,
  pcf_id: 10426,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PlanTemplate, { of: TeamPlan, words: "who takes over each key role" }, {
    result: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    work: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    who: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    cost: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what the plan for who takes over takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TeamPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
