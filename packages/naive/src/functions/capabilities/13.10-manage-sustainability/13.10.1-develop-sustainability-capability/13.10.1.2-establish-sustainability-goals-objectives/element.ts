import { E13_10_1, E13_10_1_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { GoalTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, LongTermStrategy, SustainabilityGoalsRequest, SustainabilityPolicyDecision } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";

// APQC PCF 8.0, element 21594, name: "Establish sustainability goals/objectives"
// APQC PCF 8.0, element 21594, definition: "Establishing organizational sustainability goals/objectives. Gather, align, and promote organization-wide sustainability goals that collectively address the overall sustainability requirements. Ensure the goals are measurable and have qualitative and quantitative targets."
// Ours, printed from the slots below, name: "Set each goal for sustainability"
// Ours, printed from the slots below, definition: "Set each goal for sustainability, so that everyone working on sustainability can tell what is meant to become true, and whether it has. What is true once it is met is stated by a sustainability goals request that activity 13.10.1.2 raises and the goal record. The figure that shows it is stated by the goal record. The date it is meant for is stated by the goal record. Who answers for it is stated by the goal record. The larger goal it serves is stated by the long term strategy record. It is set, and changed, only by the decision rights record. It starts when the sustainability policy decision is taken. It reads the long term strategy and sustainability policy records. It is held to the decision rights and publication policy records. The capabilities agent performs it. It raises a sustainability goals request."
export const e13_10_1_2: Element = {
  id: "13.10.1.2", level: 4, parent: E13_10_1,
  pcf_id: 21594,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: Goal, words: "sustainability" }, {
    true_when: proposed([{ request: SustainabilityGoalsRequest, raised_by: E13_10_1_2 }, { record: Goal }], TEMPLATE_DRAFT),
    measure: proposed({ record: Goal }, TEMPLATE_DRAFT),
    due: proposed({ record: Goal }, TEMPLATE_DRAFT),
    owner: proposed({ record: Goal }, TEMPLATE_DRAFT),
    serves: proposed({ record: LongTermStrategy }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SustainabilityGoalsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: LongTermStrategy, place: "inside" },
    { record: SustainabilityPolicyDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
