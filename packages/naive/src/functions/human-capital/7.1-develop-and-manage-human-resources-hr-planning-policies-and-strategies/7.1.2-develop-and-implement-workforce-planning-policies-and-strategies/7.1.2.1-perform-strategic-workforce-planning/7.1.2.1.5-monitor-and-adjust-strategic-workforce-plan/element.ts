import { E7_1_2_1, E7_1_3_1 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { HrObjectiveRealizationComputation, HumanCapitalAgent } from "../../../../../shared/owed.ts";
import { Goal } from "../../../../../../records/types/goal.record.ts";
import { People } from "../../../../../../records/types/people.record.ts";
import { TeamPlan } from "../../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 21643, name: "Monitor and adjust strategic workforce plan"
// APQC PCF 8.0, element 21643, definition: "Tracking workforce outcomes and changes in business needs to update workforce plans and address emerging gaps, risks, or opportunities."
// Ours, printed from the slots below, name: "Track and correct the performance of the workforce plan"
// Ours, printed from the slots below, definition: "Track and correct the performance of the workforce plan, so that where the workforce plan falls short is seen while there is still time to act. What was expected is stated by the team plan record. What happened is stated by the people record. How far apart the two are is hr objective realization, which activity 7.1.3.1 computes. Why they differ is stated by nothing, because no record says why the workforce plan was not met. What is done about it is stated by the team plan record. It starts when the team plan is accepted or Strategy decides an organizational design. It reads the team plan, goal and people records. It is held to the decision rights, delegation and internal terms records. The human capital agent performs it. It writes the team plan record."
export const e7_1_2_1_5: Element = {
  id: "7.1.2.1.5", level: 5, parent: E7_1_2_1,
  pcf_id: 21643,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("track and correct", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: TeamPlan, words: "the workforce plan" }, {
    expected: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    happened: proposed({ record: People }, TEMPLATE_DRAFT),
    gap: proposed({ computed: HrObjectiveRealizationComputation, from: E7_1_3_1 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why the workforce plan was not met" }, TEMPLATE_DRAFT),
    answer: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TeamPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: Goal, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to update workforce plans and address emerging gaps , risks , or opportunities", DEFINITION_CUE, 0.91),
  arrows: derived(readersOfWhatItWrites),
};
