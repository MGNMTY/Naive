import { E3_3_7 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DesignTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, PackagingStrategyDecision } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { MarketingBrand } from "../../../../../records/types/marketing-brand.record.ts";
import { PriceList } from "../../../../../records/types/price-list.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";
import { ValidationPricing } from "../../../../../records/types/validation-pricing.record.ts";

// APQC PCF 8.0, element 10178, name: "Plan packaging strategy"
// APQC PCF 8.0, element 10178, definition: "Creating a strategic road map for how to package products/services into desirable solutions while increasing profitability. Create a scheme for how the organization will bundle and wrap its products/services into a presentable and sellable offering. Consider what aspects or components of an offering the organization can extract the maximum revenue from, and reduce the less profitable constituents while maintaining a high perceptible value for the customers. Balance maximizing profit with benefits to the customer."
// Ours, printed from the slots below, name: "Plan the design of each product's package"
// Ours, printed from the slots below, definition: "Plan the design of each product's package, so that whoever makes each product's package knows what to make, and it does what it is for once made. What it must do is stated by the packaging strategy decision. Its parts, and how they fit, are stated by the packaging strategy decision. How it behaves in use is stated by nothing, because no record says how a package holds up on the shelf and in the post. What it must stay within is stated by the validation pricing record and the marketing brand record. Why this was chosen is stated by the packaging strategy decision and the segment record. That it works is shown by the packaging strategy decision. It is approved only by the decision rights record. It starts when a product is added, a test says the packaging fails or feedback says the packaging fails. It reads the product, service offer, validation pricing, segment, marketing brand and price list records. It is held to the decision rights record. The marketing and sales agent performs it. It writes the decision record record. It records the packaging strategy decision."
export const e3_3_7_1: Element = {
  id: "3.3.7.1", level: 4, parent: E3_3_7,
  pcf_id: 10178,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("plan", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(DesignTemplate, { of: Product, words: "each product's package" }, {
    does: proposed({ decision: PackagingStrategyDecision }, TEMPLATE_DRAFT),
    made_of: proposed({ decision: PackagingStrategyDecision }, TEMPLATE_DRAFT),
    behaves: proposed({ none: "no record says how a package holds up on the shelf and in the post" }, TEMPLATE_DRAFT),
    limits: proposed([{ record: ValidationPricing }, { record: MarketingBrand }], TEMPLATE_DRAFT),
    why: proposed([{ decision: PackagingStrategyDecision }, { record: Segment }], TEMPLATE_DRAFT),
    shown_by: proposed({ decision: PackagingStrategyDecision }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PackagingStrategyDecision, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: ValidationPricing, place: "inside" },
    { record: Segment, place: "inside" },
    { record: MarketingBrand, place: "inside" },
    { record: PriceList, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E3_3_7 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
