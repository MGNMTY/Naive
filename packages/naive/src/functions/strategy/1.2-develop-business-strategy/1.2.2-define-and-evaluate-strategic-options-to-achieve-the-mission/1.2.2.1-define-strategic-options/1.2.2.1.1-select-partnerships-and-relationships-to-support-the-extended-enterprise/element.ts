import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { LongTermStrategy, StrategyAgent } from "../../../../../shared/owed.ts";
import { E1_2_2_1 } from "../../../../handles.ts";
import { Constraints } from "../../../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { Mission } from "../../../../../../records/types/mission.record.ts";
import { Partner } from "../../../../../../records/types/partner.record.ts";
import { Product } from "../../../../../../records/types/product.record.ts";
import { ValueProposition } from "../../../../../../records/types/value-proposition.record.ts";

// APQC PCF 8.0, element 18083, name: "Select partnerships and relationships to support the extended enterprise"
// APQC PCF 8.0, element 18083, definition: "Supporting the design, manufacture and distribution of product and services through the extended enterprise model. This is concerned with the strategic decisions on make vs buy, in house or out sourced. Senior Executives map out how they want to run their business. Make strategic choices as to whether to buy in components / sub-assemblies, run their own distribution fleet or contract out, own their dealerships or franchise out, etc. Strategize with partnerships. Collaborate design consideration at strategy level for automotive and procurement act within the Target Operating Model set at strategy level."
// Ours, printed from the slots below, name: "Prepare the decision about what the business does itself and what it leaves to partners"
// Ours, printed from the slots below, definition: "Prepare the decision about what the business does itself and what it leaves to partners, so that the choice about what the business does itself and what it leaves to partners is made once, by the one who may make it, for reasons that can be read later. The question is stated by the mission record. What could be chosen is stated by the value proposition record. The options are judged by the constraints record. What is known about each option is stated by the product record. Who may decide is stated by the decision rights record. What follows from it is stated by the long term strategy record. It starts when the mission is accepted or a bet review falls due. It reads the mission, constraints and product records. It is held to the venture phase record. The strategy agent performs it. It writes the value proposition record."
export const e1_2_2_1_1: Element = {
  id: "1.2.2.1.1", level: 5, parent: E1_2_2_1,
  pcf_id: 18083,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("prepare", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Partner, words: "what the business does itself and what it leaves to partners" }, {
    question: proposed({ record: Mission }, TEMPLATE_DRAFT),
    options: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Constraints }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Product }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: LongTermStrategy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ValueProposition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Mission, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support the extended enterprise", DEFINITION_CUE, 0.92, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
