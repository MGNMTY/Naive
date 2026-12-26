import { E3_3_3, E3_3_3_5 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PriceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, PricingPerformanceComputation } from "../../../../shared/owed.ts";
import { Competitor } from "../../../../../records/types/competitor.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { PriceList } from "../../../../../records/types/price-list.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";
import { ValidationPricing } from "../../../../../records/types/validation-pricing.record.ts";

// APQC PCF 8.0, element 10164, name: "Execute pricing plan"
// APQC PCF 8.0, element 10164, definition: "Implementing the pricing mechanism to determine prices for all individual offerings in the organizational portfolio. Calculate the prices of all offerings based on the established methodology and/or formulaic structure."
// Ours, printed from the slots below, name: "Put into effect the price of each item on the price list"
// Ours, printed from the slots below, definition: "Put into effect the price of each item on the price list, so that customers find each item on the price list worth paying for, and the business earns enough to keep offering it. How much, and for what unit, is stated by the price list record. Which customers it holds for is stated by the price list record. The costs it must cover are stated by the validation pricing record. What customers compare it with is stated by the competitor record. A lower price is allowed only by the price list record and the decision rights record. How customers answer it is seen from pricing performance, which activity 3.3.3.5 computes. It starts when the pricing strategy decision is taken or pricing performance crosses a line. It reads the price list, product and service offer records. It is held to the pricing strategy and decision rights records. The marketing and sales agent performs it. It writes the price list record."
export const e3_3_3_4: Element = {
  id: "3.3.3.4", level: 4, parent: E3_3_3,
  pcf_id: 10164,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.48), content: proposed("put into effect", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PriceTemplate, { of: PriceList, words: "each item on the price list" }, {
    amount: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    for: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    covers: proposed({ record: ValidationPricing }, TEMPLATE_DRAFT),
    compared: proposed({ record: Competitor }, TEMPLATE_DRAFT),
    discount: proposed([{ record: PriceList }, { record: DecisionRights }], TEMPLATE_DRAFT),
    worked: proposed({ computed: PricingPerformanceComputation, from: E3_3_3_5 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PriceList, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PriceList, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRecord, source: E3_3_3 },
    { ref: DecisionRights, source: E3_3_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to determine prices for all individual offerings in the organizational portfolio", DEFINITION_CUE, 0.84, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
