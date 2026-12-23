import { E7_1_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { NeedTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent, VenturePhaseControl } from "../../../../shared/owed.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 10418, name: "Identify strategic HR needs"
// APQC PCF 8.0, element 10418, definition: "Strategically defining the current and future needs for developing an efficient HR strategy."
// Ours, printed from the slots below, name: "Identify each need of the business for people and skills"
// Ours, printed from the slots below, definition: "Identify each need of the business for people and skills, so that the business can tell which needs of the business for people and skills are worth meeting, and when one has been met. Who has it is stated by the team plan record. What is lacking is stated by the team plan record. Whether it is needed or wanted is stated by nothing, because no record tells the people the business must have from those it would like. How often it is felt, and what it costs, is stated by nothing, because no record says what an unfilled need for people costs. How it is met today is stated by the people record. That it is real is shown by the goal record and the constraints record. What would count as met is stated by the team plan record. It starts when the intake of a new business is finished, a goal changes or Strategy asks for a team plan. It reads the goal, constraints and people records. It is held to the venture phase record. The human capital agent performs it. It writes the team plan record."
export const e7_1_1_1: Element = {
  id: "7.1.1.1", level: 4, parent: E7_1_1,
  pcf_id: 10418,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.48), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(NeedTemplate, { of: TeamPlan, words: "the business for people and skills" }, {
    who: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    lack: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    kind: proposed({ none: "no record tells the people the business must have from those it would like" }, TEMPLATE_DRAFT),
    weight: proposed({ none: "no record says what an unfilled need for people costs" }, TEMPLATE_DRAFT),
    met_today: proposed({ record: People }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Goal }, { record: Constraints }], TEMPLATE_DRAFT),
    met_when: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TeamPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: VenturePhaseControl, source: E7_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
