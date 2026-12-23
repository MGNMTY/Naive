import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { LongTermStrategy, StrategyAgent, SustainabilityStatementDocument } from "../../../../shared/owed.ts";
import { E1_2_3 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Mission } from "../../../../../records/types/mission.record.ts";
import { Swot } from "../../../../../records/types/swot.record.ts";
import { ValueProposition } from "../../../../../records/types/value-proposition.record.ts";
import { Values } from "../../../../../records/types/values.record.ts";

// APQC PCF 8.0, element 14189, name: "Develop sustainability strategy"
// APQC PCF 8.0, element 14189, definition: "Formulating strategic options that create opportunities for the sustenance and prosperity of the business in the long run. Go beyond business longevity to consider alternate strategies that allow the organizations preservation of vitality over time. Earmark resources and target processes, the former of which are dedicated to the absorption of sustainable practices in the latter."
// Ours, printed from the slots below, name: "Develop the strategy for lasting for years without harming people or the environment"
// Ours, printed from the slots below, definition: "Develop the strategy for lasting for years without harming people or the environment, so that the separate choices about lasting for years without harming people or the environment pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the swot record. The approach chosen is stated by the long term strategy record. What it chooses not to do is stated by the values record. Why it should work is stated by the value proposition record. Whether it works is seen from the sustainability statement record. It is settled, and changed, only by the decision rights record. It starts when the value proposition is accepted. It reads the value proposition, mission and goal records. It is held to the decision rights record. The strategy agent performs it. It writes the long term strategy record."
export const e1_2_3_2: Element = {
  id: "1.2.3.2", level: 4, parent: E1_2_3,
  pcf_id: 14189,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: LongTermStrategy, words: "lasting for years without harming people or the environment" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: Swot }, TEMPLATE_DRAFT),
    approach: proposed({ record: LongTermStrategy }, TEMPLATE_DRAFT),
    gives_up: proposed({ record: Values }, TEMPLATE_DRAFT),
    grounds: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    progress: proposed({ record: SustainabilityStatementDocument }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LongTermStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Mission, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E1_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to consider alternate strategies that allow the organizations preservation of vitality over time", DEFINITION_CUE, 0.96, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
