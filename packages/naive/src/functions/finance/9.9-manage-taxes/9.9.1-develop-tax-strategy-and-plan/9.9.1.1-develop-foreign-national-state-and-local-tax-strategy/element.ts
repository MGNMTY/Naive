import { E9_9_1, E9_9_2_6 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, TaxComplianceComputation, TaxStrategyDecision } from "../../../../shared/owed.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { IndustryAnatomy } from "../../../../../records/types/industry-anatomy.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Ownership } from "../../../../../records/types/ownership.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";

// APQC PCF 8.0, element 10927, name: "Develop foreign, national, state, and local tax strategy"
// APQC PCF 8.0, element 10927, definition: "Developing a tax strategy for foreign, national, state, local administration. Set up tax strategies for foreign trade in imports and exports and at national, state, and local level."
// Ours, printed from the slots below, name: "Choose the strategy for paying tax in each country, state and town"
// Ours, printed from the slots below, definition: "Choose the strategy for paying tax in each country, state and town, so that the separate choices about paying tax in each country, state and town pull the same way. The goal it serves is stated by nothing, because the design gives the tax strategy no goal to serve. What stands in the way is stated by the obligation record. The approach chosen is stated by the tax strategy decision. What it chooses not to do is stated by the tax strategy decision. Why it should work is stated by the ownership record, the industry anatomy record, the product record and the customer account record. Whether it works is seen from tax compliance, which activity 9.9.2.6 computes. It is settled, and changed, only by the decision rights record. It starts when the intake of a new business is finished, sales, staff or a legal entity start in a new tax jurisdiction or the year starts. It reads the ownership, industry anatomy, product, people, customer account and obligation records. It is held to the decision rights record. The founder performs it. It records the tax strategy decision."
export const e9_9_1_1: Element = {
  id: "9.9.1.1", level: 4, parent: E9_9_1,
  pcf_id: 10927,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("choose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: Obligation, words: "paying tax in each country, state and town" }, {
    end: proposed({ none: "the design gives the tax strategy no goal to serve" }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    approach: proposed({ decision: TaxStrategyDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: TaxStrategyDecision }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: Ownership }, { record: IndustryAnatomy }, { record: Product }, { record: CustomerAccount }], TEMPLATE_DRAFT),
    progress: proposed({ computed: TaxComplianceComputation, from: E9_9_2_6 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TaxStrategyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Ownership, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
    { record: Product, place: "inside" },
    { record: People, place: "inside" },
    { record: CustomerAccount, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E9_9_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
