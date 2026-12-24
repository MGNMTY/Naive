import { E3_4_1_3, E3_4_3, E3_4_3_3, E3_4_3_6 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CostTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, SalesBudgetProposal, SalesBudgetProposalComputation, SalesForecast, SalesForecastComputation } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";

// APQC PCF 8.0, element 10144, name: "Determine variable costs"
// APQC PCF 8.0, element 10144, definition: "Calculating the variable costs of production. Approximate those costs that depend on the volume of products/services produced by the organization."
// Ours, printed from the slots below, name: "Work out the cost of each extra unit sold"
// Ours, printed from the slots below, definition: "Work out the cost of each extra unit sold, so that the business knows what each extra unit sold really takes, and whether it is worth it. The amount is stated by sales budget proposal, which activity 3.4.3.3 computes. What makes it go up or down is stated by sales forecast, which activity 3.4.1.3 computes. What it buys is stated by nothing, because no record ties a cost that moves with sales to what it buys. What it is charged to is stated by the budget record. What is done about it is stated by sales budget proposal, which activity 3.4.3.6 computes. It starts when the sales forecast is computed or Finance opens a budget period. It reads the money summary and sales forecast records. It is held to the decision rights record. The marketing and sales agent performs it. It computes sales budget proposal."
export const e3_4_3_3: Element = {
  id: "3.4.3.3", level: 4, parent: E3_4_3,
  pcf_id: 10144,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.62), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CostTemplate, { of: Product, words: "each extra unit sold" }, {
    amount: proposed({ computed: SalesBudgetProposalComputation, from: E3_4_3_3 }, TEMPLATE_DRAFT),
    cause: proposed({ computed: SalesForecastComputation, from: E3_4_1_3 }, TEMPLATE_DRAFT),
    buys: proposed({ none: "no record ties a cost that moves with sales to what it buys" }, TEMPLATE_DRAFT),
    charged_to: proposed({ record: Budget }, TEMPLATE_DRAFT),
    answer: proposed({ computed: SalesBudgetProposalComputation, from: E3_4_3_6 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SalesBudgetProposal, type: "computed", place: "inside", by: SalesBudgetProposalComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MoneySummary, place: "inside" },
    { record: SalesForecast, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
