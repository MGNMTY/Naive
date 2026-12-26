import { E3_3_3, E3_3_3_5, E3_3_4_6 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PriceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, PricingPerformanceComputation, PromotionPerformanceComputation } from "../../../../shared/owed.ts";
import { Campaign } from "../../../../../records/types/campaign.record.ts";
import { Competitor } from "../../../../../records/types/competitor.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { PriceList } from "../../../../../records/types/price-list.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";
import { ValidationPricing } from "../../../../../records/types/validation-pricing.record.ts";

// APQC PCF 8.0, element 11495, name: "Implement promotional pricing programs"
// APQC PCF 8.0, element 11495, definition: "Managing schemes that offer lower pricing for a limited time as a promotional and sales incentive when launching a new product or a service."
// Ours, printed from the slots below, name: "Set the price of a product during a promotion"
// Ours, printed from the slots below, definition: "Set the price of a product during a promotion, so that customers find a product during a promotion worth paying for, and the business earns enough to keep offering it. How much, and for what unit, is stated by the price list record. Which customers it holds for is stated by the campaign record. The costs it must cover are stated by the validation pricing record. What customers compare it with is stated by the competitor record. A lower price is allowed only by the price list record and the campaign record. How customers answer it is seen from pricing performance, which activity 3.3.3.5 computes and promotion performance, which activity 3.3.4.6 computes. It starts when the pricing strategy decision is taken or pricing performance crosses a line. It reads the price list, campaign, product and service offer records. It is held to the pricing strategy record. The marketing and sales agent performs it. It writes the price list record."
export const e3_3_3_7: Element = {
  id: "3.3.3.7", level: 4, parent: E3_3_3,
  pcf_id: 11495,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PriceTemplate, { of: PriceList, words: "a product during a promotion" }, {
    amount: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    for: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    covers: proposed({ record: ValidationPricing }, TEMPLATE_DRAFT),
    compared: proposed({ record: Competitor }, TEMPLATE_DRAFT),
    discount: proposed([{ record: PriceList }, { record: Campaign }], TEMPLATE_DRAFT),
    worked: proposed([{ computed: PricingPerformanceComputation, from: E3_3_3_5 }, { computed: PromotionPerformanceComputation, from: E3_3_4_6 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PriceList, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PriceList, place: "inside" },
    { record: Campaign, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRecord, source: E3_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
