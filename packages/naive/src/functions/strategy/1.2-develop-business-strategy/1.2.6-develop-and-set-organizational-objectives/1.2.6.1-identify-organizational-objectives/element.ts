import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { GoalTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ExitCriteriaOfThePhaseControl, LongTermStrategy, StrategyAgent, VenturePhaseControl } from "../../../../shared/owed.ts";
import { E1_2_6 } from "../../../handles.ts";
import { owed } from "../../../../../records/record-type.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Mission } from "../../../../../records/types/mission.record.ts";

const VentureGoal = owed("venture-goal", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 19953, name: "Identify organizational objectives"
// APQC PCF 8.0, element 19953, definition: "Creating and developing strategic objectives that establishes a process to outline expected outcomes and guide employees' efforts."
// Ours, printed from the slots below, name: "Write down each goal for reaching the mission"
// Ours, printed from the slots below, definition: "Write down each goal for reaching the mission, so that everyone working on reaching the mission can tell what is meant to become true, and whether it has. What is true once it is met is stated by the goal record. The figure that shows it is stated by the goal record. The date it is meant for is stated by the goal record. Who answers for it is stated by the goal record. The larger goal it serves is stated by the mission record and the venture goal record. It is set, and changed, only by the decision rights record. It starts when the mission is accepted, the long-term strategy is accepted or a period ends. It reads the mission, long term strategy and venture goal records. It is held to the exit criteria of the phase and venture phase records. The strategy agent performs it. It writes the goal record."
export const e1_2_6_1: Element = {
  id: "1.2.6.1", level: 4, parent: E1_2_6,
  pcf_id: 19953,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write down", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: Mission, words: "reaching the mission" }, {
    true_when: proposed({ record: Goal }, TEMPLATE_DRAFT),
    measure: proposed({ record: Goal }, TEMPLATE_DRAFT),
    due: proposed({ record: Goal }, TEMPLATE_DRAFT),
    owner: proposed({ record: Goal }, TEMPLATE_DRAFT),
    serves: proposed([{ record: Mission }, { record: VentureGoal }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Goal, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Mission, place: "inside" },
    { record: LongTermStrategy, place: "inside" },
    { record: VentureGoal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: ExitCriteriaOfThePhaseControl, source: E1_2_6 },
    { ref: VenturePhaseControl, source: E1_2_6 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to outline expected outcomes and guide employees ' efforts", DEFINITION_CUE, 0.99),
  arrows: derived(readersOfWhatItWrites),
};
