import { E3_2_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PositioningTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, StakeholderProfile, WordingLockControl } from "../../../../shared/owed.ts";
import { Competitor } from "../../../../../records/types/competitor.record.ts";
import { MarketingBrand } from "../../../../../records/types/marketing-brand.record.ts";
import { MarketingMessage } from "../../../../../records/types/marketing-message.record.ts";
import { Mission } from "../../../../../records/types/mission.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";
import { ValueProposition } from "../../../../../records/types/value-proposition.record.ts";
import { Vision } from "../../../../../records/types/vision.record.ts";

// APQC PCF 8.0, element 11170, name: "Develop value proposition including brand positioning for target segments"
// APQC PCF 8.0, element 11170, definition: "Boosting the attractiveness of products/services to the targeted customers and creating a unique brand projection around these features. Identify and enhance those product/service features that reinforce the attractiveness of these offerings, for these segments of customers. Underscore the perceived value delivered to the customers by clearly specifying the relevance and desirability of these products/services. Once it has been clarified how the organization's offerings meet the customer's expectations or deliver specific benefits, position the brands around these benefits."
// Ours, printed from the slots below, name: "Develop the positioning of the brand in each target group"
// Ours, printed from the slots below, definition: "Develop the positioning of the brand in each target group, so that the customers the brand in each target group is for know why to choose it over the alternatives. Which customers it speaks to is stated by the segment record. The need it speaks to is stated by the stakeholder profile record. What it promises them is stated by the marketing message record and the value proposition record. What they would choose otherwise is stated by the competitor record. Why they should believe it is stated by the value proposition record and the marketing message record. How it is recognized is stated by the marketing brand record. It starts when a segment becomes primary, the value proposition changes, Strategy asks to communicate the vision or Strategy asks to communicate the mission. It reads the value proposition, segment, stakeholder profile, mission, vision, product and marketing message records. It is held to the publication policy record and the rule that only a person approves public words. The marketing and sales agent performs it. It writes the marketing message record."
export const e3_2_1_2: Element = {
  id: "3.2.1.2", level: 4, parent: E3_2_1,
  pcf_id: 11170,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PositioningTemplate, { of: Segment, words: "the brand in each target group" }, {
    for: proposed({ record: Segment }, TEMPLATE_DRAFT),
    need: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    promise: proposed([{ record: MarketingMessage }, { record: ValueProposition }], TEMPLATE_DRAFT),
    instead_of: proposed({ record: Competitor }, TEMPLATE_DRAFT),
    proof: proposed([{ record: ValueProposition }, { record: MarketingMessage }], TEMPLATE_DRAFT),
    look: proposed({ record: MarketingBrand }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MarketingMessage, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Segment, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Mission, place: "inside" },
    { record: Vision, place: "inside" },
    { record: Product, place: "inside" },
    { record: MarketingMessage, place: "inside" },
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
