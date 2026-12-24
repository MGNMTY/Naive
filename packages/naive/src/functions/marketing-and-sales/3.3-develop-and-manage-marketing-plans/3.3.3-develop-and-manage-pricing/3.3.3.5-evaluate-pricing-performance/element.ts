import { E3_3_3, E3_3_3_5, E3_4_1_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, MoneySummaryComputation, PricingPerformance, PricingPerformanceComputation, SalesForecast, SalesForecastComputation } from "../../../../shared/owed.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { PriceList } from "../../../../../records/types/price-list.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";

// APQC PCF 8.0, element 10165, name: "Evaluate pricing performance"
// APQC PCF 8.0, element 10165, definition: "Examining the efficiency of pricing with the objective of identifying any divergence from the equilibrium prices and avoiding any deadweight loss. Gauge the performance of the pricing plan by tracking growth in the revenue and/or customer uptake, secured as a result of new prices. Measure the performance of pricing by periodically checking the profits generated from the sale of each of the organization's offerings against the backdrop of any events that may have influenced the uptake of a certain good/service by the customer base."
// Ours, printed from the slots below, name: "Evaluate the performance of pricing"
// Ours, printed from the slots below, definition: "Evaluate the performance of pricing, so that where pricing falls short is seen while there is still time to act. What was expected is stated by sales forecast, which activity 3.4.1.4 computes. What happened is stated by the sales order record and money summary, which activity 9.7.2.1 computes. How far apart the two are is pricing performance, which activity 3.3.3.5 computes. Why they differ is stated by nothing, because no record says why a price sold more or less than expected. What is done about it is stated by the price list record. It starts when the price list record is written. It reads the price list, sales forecast and money summary records. It is held to the pricing strategy and decision rights records. The marketing and sales agent performs it. It computes pricing performance."
export const e3_3_3_5: Element = {
  id: "3.3.3.5", level: 4, parent: E3_3_3,
  pcf_id: 10165,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: PriceList, words: "pricing" }, {
    expected: proposed({ computed: SalesForecastComputation, from: E3_4_1_4 }, TEMPLATE_DRAFT),
    happened: proposed([{ record: SalesOrder }, { computed: MoneySummaryComputation }], TEMPLATE_DRAFT),
    gap: proposed({ computed: PricingPerformanceComputation, from: E3_3_3_5 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why a price sold more or less than expected" }, TEMPLATE_DRAFT),
    answer: proposed({ record: PriceList }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PricingPerformance, type: "computed", place: "inside", by: PricingPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PriceList, place: "inside" },
    { record: SalesForecast, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
