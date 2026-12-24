import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { LongTermStrategy, ObjectivePerformanceComputation, StrategyAgent } from "../../../../shared/owed.ts";
import { E1_2_3, E1_2_6_3 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Swot } from "../../../../../records/types/swot.record.ts";
import { ValueProposition } from "../../../../../records/types/value-proposition.record.ts";

// APQC PCF 8.0, element 19951, name: "Develop shared services strategy"
// APQC PCF 8.0, element 19951, definition: "Charting a plan to leverage internal services and support functions throughout the organization. Delineate a framework of parameters and criteria to selectively filter service areas for inclusion among the organization’s common resources. Arrange the organizations functional areas to create efficiencies of scale in the delivery of internal services."
// Ours, printed from the slots below, name: "Develop the strategy for support work shared between parts of the business"
// Ours, printed from the slots below, definition: "Develop the strategy for support work shared between parts of the business, so that the separate choices about support work shared between parts of the business pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the swot record. The approach chosen is stated by the long term strategy record. What it chooses not to do is stated by the value proposition record. Why it should work is stated by the value proposition record. Whether it works is seen from objective performance, which activity 1.2.6.3 computes. It is settled, and changed, only by the decision rights record. It starts when the value proposition is accepted. It reads the value proposition and goal records. It is held to the decision rights record. The strategy agent performs it. It writes the long term strategy record."
export const e1_2_3_6: Element = {
  id: "1.2.3.6", level: 4, parent: E1_2_3,
  pcf_id: 19951,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: LongTermStrategy, words: "support work shared between parts of the business" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: Swot }, TEMPLATE_DRAFT),
    approach: proposed({ record: LongTermStrategy }, TEMPLATE_DRAFT),
    gives_up: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    grounds: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    progress: proposed({ computed: ObjectivePerformanceComputation, from: E1_2_6_3 }, TEMPLATE_DRAFT),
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
  purpose: proposed("to create efficiencies of scale in the delivery of internal services", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
