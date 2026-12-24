import { E7_1_2_1 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { HumanCapitalAgent } from "../../../../../shared/owed.ts";
import { Budget } from "../../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { OrgUnit } from "../../../../../../records/types/org-unit.record.ts";
import { People } from "../../../../../../records/types/people.record.ts";
import { TeamPlan } from "../../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 10424, name: "Perform business unit workforce planning"
// APQC PCF 8.0, element 10424, definition: "Determining the requirements for employees and the need for employee resourcing for each unit/function. Lay out a plan detailing employee resourcing requirements of individual functions and the organization as a whole."
// Ours, printed from the slots below, name: "Make the plan for the people each unit needs"
// Ours, printed from the slots below, definition: "Make the plan for the people each unit needs, so that those who work on the people each unit needs reach one result by a date, and each knows their part. The result it is meant to reach is stated by the org unit record. The work that gets there is stated by the team plan record. Who does each part is stated by the org unit record. By when each part is done is stated by the team plan record. The money and hours it may use are stated by the budget record. What it takes for granted is stated by nothing, because no record says what the plan of one unit takes for granted. Whether it is on course is seen from the org unit record. It is approved only by the decision rights record. It starts when the team plan is accepted or Strategy decides an organizational design. It reads the people and org unit records. It is held to the decision rights, delegation and internal terms records. The human capital agent performs it. It writes the team plan record."
export const e7_1_2_1_2: Element = {
  id: "7.1.2.1.2", level: 5, parent: E7_1_2_1,
  pcf_id: 10424,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: OrgUnit, words: "the people each unit needs" }, {
    result: proposed({ record: OrgUnit }, TEMPLATE_DRAFT),
    work: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    who: proposed({ record: OrgUnit }, TEMPLATE_DRAFT),
    dates: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what the plan of one unit takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: OrgUnit }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TeamPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: OrgUnit, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
