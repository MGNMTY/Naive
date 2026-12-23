import { E7_1_1_5, E7_1_3, E7_1_3_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HrCostComputation, HrObjectiveRealization, HrObjectiveRealizationComputation, HumanCapitalAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 10438, name: "Review and revise HR plans"
// APQC PCF 8.0, element 10438, definition: "Reassessing the strategies, plans, and policies of the HR function, with the objective of revising them. Revisit the schematic plans for the HR function. Taking stock of any suggestions or feedback from the stakeholders, revamp the blueprint of HR strategies and plans."
// Ours, printed from the slots below, name: "Review and revise the plan for managing the business's people"
// Ours, printed from the slots below, definition: "Review and revise the plan for managing the business's people, so that those who work on managing the business's people reach one result by a date, and each knows their part. The result it is meant to reach is stated by the goal record. The work that gets there is stated by the team plan record. Who does each part is stated by the team plan record. By when each part is done is stated by the team plan record. The money and hours it may use are stated by hr cost, which activity 7.1.1.5 computes. What it takes for granted is stated by nothing, because no record says what the HR plan takes for granted. Whether it is on course is seen from hr objective realization, which activity 7.1.3.1 computes. It is approved only by the decision rights record. It starts when the hr objective realization record is written. It reads the team plan, hr objective realization, goal and people records. It is held to the decision rights record. The human capital agent performs it. It writes the team plan record."
export const e7_1_3_4: Element = {
  id: "7.1.3.4", level: 4, parent: E7_1_3,
  pcf_id: 10438,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("review and revise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: TeamPlan, words: "managing the business's people" }, {
    result: proposed({ record: Goal }, TEMPLATE_DRAFT),
    work: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    who: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    cost: proposed({ computed: HrCostComputation, from: E7_1_1_5 }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what the HR plan takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ computed: HrObjectiveRealizationComputation, from: E7_1_3_1 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TeamPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: HrObjectiveRealization, place: "inside" },
    { record: Goal, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E7_1_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
