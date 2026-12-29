import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { StrategyAgent } from "../../../../shared/owed.ts";
import { E1_3_3 } from "../../../handles.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { PrioritizationModel } from "../../../../../records/types/prioritization-model.record.ts";
import { StrategicInitiative } from "../../../../../records/types/strategic-initiative.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 19980, name: "Prioritize strategic initiatives"
// APQC PCF 8.0, element 19980, definition: "Listing the most effective procedures in the order of most important to the least. Create measures or filter for determining which of many \"strategic initiatives\" is most important to the least important."
// Ours, printed from the slots below, name: "Prepare the decision about which strategic projects come first"
// Ours, printed from the slots below, definition: "Prepare the decision about which strategic projects come first, so that the choice about which strategic projects come first is made once, by the one who may make it, for reasons that can be read later. The question is stated by the goal record. What could be chosen is stated by the strategic initiative record. The options are judged by the constraints record, the money summary record and the team plan record. What is known about each option is stated by the strategic initiative record. Who may decide is stated by the decision rights record. What follows from it is stated by the strategic initiative record. It starts when the candidate initiatives are scored or the budget changes. It reads the strategic initiative, constraints, money summary and team plan records. It is held to the decision rights record. The strategy agent performs it. It writes the strategic initiative and prioritization model records."
export const e1_3_3_1: Element = {
  id: "1.3.3.1", level: 4, parent: E1_3_3,
  pcf_id: 19980,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("prepare", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: StrategicInitiative, words: "which strategic projects come first" }, {
    question: proposed({ record: Goal }, TEMPLATE_DRAFT),
    options: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Constraints }, { record: MoneySummary }, { record: TeamPlan }], TEMPLATE_DRAFT),
    evidence: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  // Declared, not proposed: that this activity writes prioritization-model was agreed on 2026-12-26 (docs/master/builds/strategy-record-types.json).
  outputs: [
    { record: StrategicInitiative, type: "stored", place: "inside" },
    { record: PrioritizationModel, type: "stored", place: "inside" },
  ],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StrategicInitiative, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E1_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
