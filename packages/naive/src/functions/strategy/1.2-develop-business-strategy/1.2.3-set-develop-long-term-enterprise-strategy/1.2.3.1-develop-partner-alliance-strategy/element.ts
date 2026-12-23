import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { LongTermStrategy, PartnerResultsComputation, StrategyAgent } from "../../../../shared/owed.ts";
import { E1_2_3 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Mission } from "../../../../../records/types/mission.record.ts";
import { Partner } from "../../../../../records/types/partner.record.ts";
import { Swot } from "../../../../../records/types/swot.record.ts";
import { ValueProposition } from "../../../../../records/types/value-proposition.record.ts";

// APQC PCF 8.0, element 16803, name: "Develop partner/alliance strategy"
// APQC PCF 8.0, element 16803, definition: "Defining direction and plan objectives for external relationships and partnering with other companies to deliver product/services. Focus on creating a vision and strategic objectives and culminate in creating measures for the strategic alliance or partnership."
// Ours, printed from the slots below, name: "Develop the strategy for partners and alliances"
// Ours, printed from the slots below, definition: "Develop the strategy for partners and alliances, so that the separate choices about partners and alliances pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the swot record. The approach chosen is stated by the long term strategy record. What it chooses not to do is stated by the value proposition record. Why it should work is stated by the value proposition record. Whether it works is seen from partner results, which activity 3.5.5.3 computes. It is settled, and changed, only by the decision rights record. It starts when the value proposition is accepted. It reads the value proposition, mission and goal records. It is held to the decision rights record. The strategy agent performs it. It writes the long term strategy record."
export const e1_2_3_1: Element = {
  id: "1.2.3.1", level: 4, parent: E1_2_3,
  pcf_id: 16803,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: Partner, words: "partners and alliances" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: Swot }, TEMPLATE_DRAFT),
    approach: proposed({ record: LongTermStrategy }, TEMPLATE_DRAFT),
    gives_up: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    grounds: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    progress: proposed({ computed: PartnerResultsComputation }, TEMPLATE_DRAFT),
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
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
