import { E3_2_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PositioningTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, StakeholderProfile, WordingLockControl } from "../../../../shared/owed.ts";
import { Competitor } from "../../../../../records/types/competitor.record.ts";
import { MarketingBrand } from "../../../../../records/types/marketing-brand.record.ts";
import { MarketingMessage } from "../../../../../records/types/marketing-message.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";
import { ValidationProblem } from "../../../../../records/types/validation-problem.record.ts";
import { ValueProposition } from "../../../../../records/types/value-proposition.record.ts";

// APQC PCF 8.0, element 11169, name: "Define offering and positioning"
// APQC PCF 8.0, element 11169, definition: "Defining problem(s) that the organization's products/services solve for the customers, thereby determining how they are positioned in the market. Refine the product/service concepts from the perspective of customers. Succinctly outline the problem the organization's offerings solves for the customers, making a case for why the customer should buy a product or use a service. Define the offering's unique value."
// Ours, printed from the slots below, name: "Define the positioning of each single product"
// Ours, printed from the slots below, definition: "Define the positioning of each single product, so that the customers each single product is for know why to choose it over the alternatives. Which customers it speaks to is stated by the segment record. The need it speaks to is stated by the validation problem record. What it promises them is stated by the marketing message record. What they would choose otherwise is stated by the competitor record. Why they should believe it is stated by the value proposition record. How it is recognized is stated by the marketing brand record. It starts when a segment becomes primary, the value proposition changes, Strategy asks to communicate the vision or Strategy asks to communicate the mission. It reads the value proposition, product, segment, stakeholder profile, validation problem and competitor records. It is held to the publication policy record and the rule that only a person approves public words. The marketing and sales agent performs it. It writes the marketing message record."
export const e3_2_1_1: Element = {
  id: "3.2.1.1", level: 4, parent: E3_2_1,
  pcf_id: 11169,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PositioningTemplate, { of: Product, words: "each single product" }, {
    for: proposed({ record: Segment }, TEMPLATE_DRAFT),
    need: proposed({ record: ValidationProblem }, TEMPLATE_DRAFT),
    promise: proposed({ record: MarketingMessage }, TEMPLATE_DRAFT),
    instead_of: proposed({ record: Competitor }, TEMPLATE_DRAFT),
    proof: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    look: proposed({ record: MarketingBrand }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MarketingMessage, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Product, place: "inside" },
    { record: Segment, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationProblem, place: "inside" },
    { record: Competitor, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PublicationPolicy, source: E3_2_1 },
    { ref: WordingLockControl, source: E3_2_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
