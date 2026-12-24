import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { LongTermStrategy, StrategyAgent, SustainedPerformanceComputation } from "../../../../shared/owed.ts";
import { E1_2_3 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Swot } from "../../../../../records/types/swot.record.ts";
import { ValueProposition } from "../../../../../records/types/value-proposition.record.ts";

// APQC PCF 8.0, element 14197, name: "Develop lean/continuous improvement strategy"
// APQC PCF 8.0, element 14197, definition: "Developing strategies for the optimization of processes and the improvement of functional areas in order to improve the bottom line. Create a road map of decision choices that would allow the organization to continuously enhance process efficiencies and advance performance standards."
// Ours, printed from the slots below, name: "Develop the strategy for making the work faster, cheaper and better year after year"
// Ours, printed from the slots below, definition: "Develop the strategy for making the work faster, cheaper and better year after year, so that the separate choices about making the work faster, cheaper and better year after year pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the swot record. The approach chosen is stated by the long term strategy record. What it chooses not to do is stated by the value proposition record. Why it should work is stated by the value proposition record. Whether it works is seen from sustained performance, which activity 13.4.4.1 computes. It is settled, and changed, only by the decision rights record. It starts when the value proposition is accepted. It reads the value proposition and goal records. It is held to the decision rights record. The strategy agent performs it. It writes the long term strategy record."
export const e1_2_3_7: Element = {
  id: "1.2.3.7", level: 4, parent: E1_2_3,
  pcf_id: 14197,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: LongTermStrategy, words: "making the work faster, cheaper and better year after year" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: Swot }, TEMPLATE_DRAFT),
    approach: proposed({ record: LongTermStrategy }, TEMPLATE_DRAFT),
    gives_up: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    grounds: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    progress: proposed({ computed: SustainedPerformanceComputation }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LongTermStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E1_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("improve the bottom line", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
