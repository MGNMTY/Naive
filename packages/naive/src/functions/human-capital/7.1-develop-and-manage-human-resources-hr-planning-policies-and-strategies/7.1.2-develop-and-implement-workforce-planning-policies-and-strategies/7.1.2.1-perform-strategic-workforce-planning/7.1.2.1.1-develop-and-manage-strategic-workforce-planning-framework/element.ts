import { E7_1_2_1, E7_1_3_1 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { HrObjectiveRealizationComputation, HumanCapitalAgent } from "../../../../../shared/owed.ts";
import { Constraints } from "../../../../../../records/types/constraints.record.ts";
import { Goal } from "../../../../../../records/types/goal.record.ts";
import { People } from "../../../../../../records/types/people.record.ts";
import { TeamPlan } from "../../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 21640, name: "Develop and manage strategic workforce planning framework"
// APQC PCF 8.0, element 21640, definition: "Defining and maintaining the structure, principles, and approaches used to assess workforce supply and demand, capabilities, and gaps over the strategic planning horizon."
// Ours, printed from the slots below, name: "Develop and keep up the process for working out which people and skills will be needed"
// Ours, printed from the slots below, definition: "Develop and keep up the process for working out which people and skills will be needed, so that working out which people and skills will be needed comes out the same way each time, whoever does the work. What starts it is stated by the goal record. What it takes in is stated by the goal record and the people record. The steps are stated by nothing, because the steps for working out who will be needed are not written down yet. The rules it is held to are stated by the constraints record. What comes out is stated by the team plan record. Whether it goes right is seen from hr objective realization, which activity 7.1.3.1 computes. Who answers for it is stated by the team plan record. It starts when the team plan is accepted or Strategy decides an organizational design. It reads the goal and constraints records. It is held to the decision rights, delegation and internal terms records. The human capital agent performs it. It writes the team plan record."
export const e7_1_2_1_1: Element = {
  id: "7.1.2.1.1", level: 5, parent: E7_1_2_1,
  pcf_id: 21640,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("develop and keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: TeamPlan, words: "working out which people and skills will be needed" }, {
    start: proposed({ record: Goal }, TEMPLATE_DRAFT),
    uses: proposed([{ record: Goal }, { record: People }], TEMPLATE_DRAFT),
    steps: proposed({ none: "the steps for working out who will be needed are not written down yet" }, TEMPLATE_DRAFT),
    rules: proposed({ record: Constraints }, TEMPLATE_DRAFT),
    result: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    watched: proposed({ computed: HrObjectiveRealizationComputation, from: E7_1_3_1 }, TEMPLATE_DRAFT),
    owner: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TeamPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Constraints, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to assess workforce supply and demand , capabilities , and gaps over the strategic planning horizon", DEFINITION_CUE, 0.78),
  arrows: derived(readersOfWhatItWrites),
};
