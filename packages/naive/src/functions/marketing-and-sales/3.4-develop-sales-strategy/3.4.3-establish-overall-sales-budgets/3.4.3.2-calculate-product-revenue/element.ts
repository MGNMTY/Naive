import { E3_4_1_3, E3_4_3, E3_4_3_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ForecastTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, SalesBudgetProposal, SalesBudgetProposalComputation, SalesForecast, SalesForecastComputation } from "../../../../shared/owed.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";

// APQC PCF 8.0, element 10143, name: "Calculate product revenue"
// APQC PCF 8.0, element 10143, definition: "Estimating revenue from the sale of products/services. Approximate the anticipated sale of products/services and multiply it by the selling price of the respective offering. (This represents the total amount of money that the organization receives from the sale of its portfolio of offerings.)"
// Ours, printed from the slots below, name: "Work out the forecast of income from each product"
// Ours, printed from the slots below, definition: "Work out the forecast of income from each product, so that the business prepares for the income from each product it is likely to see, and learns how far off it was. What is expected is stated by sales budget proposal, which activity 3.4.3.2 computes. The period it is for is stated by sales forecast, which activity 3.4.1.3 computes. It is worked out from sales forecast, which activity 3.4.1.3 computes, the sales order record and the product record. What it takes for granted is stated by sales forecast, which activity 3.4.1.3 computes. The certainty is stated by nothing, because no record says how sure the income figure is. How far off it turned out is seen from the sales order record. It starts when the sales forecast is computed or Finance opens a budget period. It reads the sales forecast, sales order and product records. It is held to the decision rights record. The marketing and sales agent performs it. It computes sales budget proposal."
export const e3_4_3_2: Element = {
  id: "3.4.3.2", level: 4, parent: E3_4_3,
  pcf_id: 10143,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.47), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ForecastTemplate, { of: Product, words: "income from each product" }, {
    figure: proposed({ computed: SalesBudgetProposalComputation, from: E3_4_3_2 }, TEMPLATE_DRAFT),
    horizon: proposed({ computed: SalesForecastComputation, from: E3_4_1_3 }, TEMPLATE_DRAFT),
    basis: proposed([{ computed: SalesForecastComputation, from: E3_4_1_3 }, { record: SalesOrder }, { record: Product }], TEMPLATE_DRAFT),
    assumes: proposed({ computed: SalesForecastComputation, from: E3_4_1_3 }, TEMPLATE_DRAFT),
    sure: proposed({ none: "no record says how sure the income figure is" }, TEMPLATE_DRAFT),
    error: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SalesBudgetProposal, type: "computed", place: "inside", by: SalesBudgetProposalComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SalesForecast, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
