import { E7_1_1_5, E7_1_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HrCostComputation, HumanCapitalAgent } from "../../../../shared/owed.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 21693, name: "Perform strategic workforce planning"
// APQC PCF 8.0, element 21693, definition: "Evaluating the current and future skill requirements of the organization with regard to the overall corporate strategy of the organization and market conditions. Identify and establish the minimum skills needed for the requisite HR needs."
// Ours, printed from the slots below, name: "Make the plan for the people and skills the business will need"
// Ours, printed from the slots below, definition: "Make the plan for the people and skills the business will need, so that those who work on the people and skills the business will need reach one result by a date, and each knows their part. The result it is meant to reach is stated by the goal record. The work that gets there is stated by the team plan record. Who does each part is stated by the team plan record. By when each part is done is stated by the team plan record. The money and hours it may use are stated by hr cost, which activity 7.1.1.5 computes. What it takes for granted is stated by nothing, because no record says what the forecast of people needed takes for granted. Whether it is on course is seen from the people record. It is approved only by the decision rights record. It starts when the team plan is accepted or Strategy decides an organizational design. It reads the team plan, goal, constraints and people records. It is held to the decision rights, delegation and internal terms records. The human capital agent performs it. It writes the team plan record."
export const e7_1_2_1: Element = {
  id: "7.1.2.1", level: 4, parent: E7_1_2,
  pcf_id: 21693,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: TeamPlan, words: "the people and skills the business will need" }, {
    result: proposed({ record: Goal }, TEMPLATE_DRAFT),
    work: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    who: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    cost: proposed({ computed: HrCostComputation, from: E7_1_1_5 }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what the forecast of people needed takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: People }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TeamPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
