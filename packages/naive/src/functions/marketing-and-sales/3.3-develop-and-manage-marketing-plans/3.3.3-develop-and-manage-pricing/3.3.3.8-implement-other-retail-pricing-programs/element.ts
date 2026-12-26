import { E3_3_3, E3_3_3_5, E3_4_1_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PriceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, PricingPerformanceComputation, SalesForecast, SalesForecastComputation } from "../../../../shared/owed.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { Competitor } from "../../../../../records/types/competitor.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { PriceList } from "../../../../../records/types/price-list.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ValidationPricing } from "../../../../../records/types/validation-pricing.record.ts";

// APQC PCF 8.0, element 11496, name: "Implement other retail pricing programs"
// APQC PCF 8.0, element 11496, definition: "Determining the optimum consumer pricing for each product or service at the point of sale, based on production and distribution costs and estimated sales volume."
// Ours, printed from the slots below, name: "Set the price of a product in a shop or an online checkout"
// Ours, printed from the slots below, definition: "Set the price of a product in a shop or an online checkout, so that customers find a product in a shop or an online checkout worth paying for, and the business earns enough to keep offering it. How much, and for what unit, is stated by the price list record. Which customers it holds for is stated by the price list record. The costs it must cover are stated by the validation pricing record and the channel record. What customers compare it with is stated by the competitor record. A lower price is allowed only by the price list record. How customers answer it is seen from sales forecast, which activity 3.4.1.4 computes and pricing performance, which activity 3.3.3.5 computes. It starts when the pricing strategy decision is taken or pricing performance crosses a line. It reads the price list, product and sales forecast records. It is held to the pricing strategy record. The marketing and sales agent performs it. It writes the price list record."
export const e3_3_3_8: Element = {
  id: "3.3.3.8", level: 4, parent: E3_3_3,
  pcf_id: 11496,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PriceTemplate, { of: PriceList, words: "a product in a shop or an online checkout" }, {
    amount: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    for: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    covers: proposed([{ record: ValidationPricing }, { record: Channel }], TEMPLATE_DRAFT),
    compared: proposed({ record: Competitor }, TEMPLATE_DRAFT),
    discount: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    worked: proposed([{ computed: SalesForecastComputation, from: E3_4_1_4 }, { computed: PricingPerformanceComputation, from: E3_3_3_5 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PriceList, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PriceList, place: "inside" },
    { record: Product, place: "inside" },
    { record: SalesForecast, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRecord, source: E3_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
