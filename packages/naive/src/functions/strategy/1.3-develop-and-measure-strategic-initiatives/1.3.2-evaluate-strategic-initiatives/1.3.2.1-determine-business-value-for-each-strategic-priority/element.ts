import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { StrategyAgent } from "../../../../shared/owed.ts";
import { E1_3_2 } from "../../../handles.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Role } from "../../../../../records/types/role.record.ts";
import { StrategicInitiative } from "../../../../../records/types/strategic-initiative.record.ts";

// APQC PCF 8.0, element 19978, name: "Determine business value for each strategic priority"
// APQC PCF 8.0, element 19978, definition: "Establishing a standard measure of value to determine the business worth for each of the Identify strategic priorities [19975]. List the effectiveness and utility for every important strategic element based on the benefit it adds to the business."
// Ours, printed from the slots below, name: "Carry out the assessment of what a proposed project is worth to the business"
// Ours, printed from the slots below, definition: "Carry out the assessment of what a proposed project is worth to the business, so that whether what a proposed project is worth to the business is good enough is known from evidence, and something is done about it. What is looked at is stated by the strategic initiative record. It is held against the goal record. The evidence is stated by the money summary record and the budget record. What was found is stated by the strategic initiative record. Who judges is stated by the role record. What is done about it is stated by the strategic initiative record. It starts when a candidate initiative is added. It reads the strategic initiative, money summary and budget records. The strategy agent performs it. It writes the strategic initiative record."
export const e1_3_2_1: Element = {
  id: "1.3.2.1", level: 4, parent: E1_3_2,
  pcf_id: 19978,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.66), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: StrategicInitiative, words: "what a proposed project is worth to the business" }, {
    of: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    against: proposed({ record: Goal }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: MoneySummary }, { record: Budget }], TEMPLATE_DRAFT),
    found: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    by: proposed({ record: Role }, TEMPLATE_DRAFT),
    next: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: StrategicInitiative, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StrategicInitiative, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to determine the business worth for each of the Identify strategic priorities", DEFINITION_CUE, 0.87, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
