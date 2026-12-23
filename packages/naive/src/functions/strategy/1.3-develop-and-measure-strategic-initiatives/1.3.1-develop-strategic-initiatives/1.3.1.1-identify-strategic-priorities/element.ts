import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { LongTermStrategy, StrategyAgent } from "../../../../shared/owed.ts";
import { E1_3_1 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { StrategicInitiative } from "../../../../../records/types/strategic-initiative.record.ts";

// APQC PCF 8.0, element 19975, name: "Identify strategic priorities"
// APQC PCF 8.0, element 19975, definition: "Creating a statement of the organization's direction to guide decision making around the allocation of resources. Provide a focus on the organization's overarching goals to ensure coherent and considered action. Strategic objectives are ranked by their importance in achieving the strategic goals. All subsequent operational or tactical planning and resource allocation is based on strategic priorities"
// Ours, printed from the slots below, name: "Prepare the decision about which goals come first"
// Ours, printed from the slots below, definition: "Prepare the decision about which goals come first, so that the choice about which goals come first is made once, by the one who may make it, for reasons that can be read later. The question is stated by the goal record. What could be chosen is stated by the goal record. The options are judged by the long term strategy record. What is known about each option is stated by the goal record. Who may decide is stated by the decision rights record. What follows from it is stated by the strategic initiative record. It starts when the objectives are accepted or the customer experience roadmap changes. It reads the goal and long term strategy records. The strategy agent performs it. It writes the strategic initiative record."
export const e1_3_1_1: Element = {
  id: "1.3.1.1", level: 4, parent: E1_3_1,
  pcf_id: 19975,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("prepare", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Goal, words: "which goals come first" }, {
    question: proposed({ record: Goal }, TEMPLATE_DRAFT),
    options: proposed({ record: Goal }, TEMPLATE_DRAFT),
    criteria: proposed({ record: LongTermStrategy }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Goal }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: StrategicInitiative, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: LongTermStrategy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure coherent", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
