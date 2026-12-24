import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { LongTermStrategy, StrategyAgent } from "../../../../shared/owed.ts";
import { E1_2_3 } from "../../../handles.ts";
import { Bet } from "../../../../../records/types/bet.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Mission } from "../../../../../records/types/mission.record.ts";
import { Swot } from "../../../../../records/types/swot.record.ts";
import { ValueProposition } from "../../../../../records/types/value-proposition.record.ts";

// APQC PCF 8.0, element 19952, name: "Develop innovation strategy"
// APQC PCF 8.0, element 19952, definition: "Developing a plan and vision to encourage advancements in technology or product/services. Create a roadmap for changing or innovating the business model to make business operations more competitive. Set up new R&D services for changing or bringing new value propositions, services, production processes, and invention of technology not previously used by competitors etc."
// Ours, printed from the slots below, name: "Develop the strategy for new technology, products and ways of working"
// Ours, printed from the slots below, definition: "Develop the strategy for new technology, products and ways of working, so that the separate choices about new technology, products and ways of working pull the same way. The goal it serves is stated by the mission record. What stands in the way is stated by the swot record. The approach chosen is stated by the long term strategy record. What it chooses not to do is stated by the value proposition record. Why it should work is stated by the value proposition record and the bet record. Whether it works is seen from the bet record. It is settled, and changed, only by the decision rights record. It starts when the value proposition is accepted. It reads the value proposition, bet and mission records. It is held to the decision rights record. The strategy agent performs it. It writes the long term strategy record."
export const e1_2_3_4: Element = {
  id: "1.2.3.4", level: 4, parent: E1_2_3,
  pcf_id: 19952,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: LongTermStrategy, words: "new technology, products and ways of working" }, {
    end: proposed({ record: Mission }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: Swot }, TEMPLATE_DRAFT),
    approach: proposed({ record: LongTermStrategy }, TEMPLATE_DRAFT),
    gives_up: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: ValueProposition }, { record: Bet }], TEMPLATE_DRAFT),
    progress: proposed({ record: Bet }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LongTermStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Bet, place: "inside" },
    { record: Mission, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E1_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to encourage advancements in technology or product / services", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};
