import { E3_4_1_3, E3_4_3, E3_4_3_2, E3_4_3_3, E3_4_3_4, E3_4_3_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ForecastTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, MoneySummaryComputation, SalesBudgetProposal, SalesBudgetProposalComputation, SalesForecastComputation } from "../../../../shared/owed.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";

// APQC PCF 8.0, element 10146, name: "Calculate net profit"
// APQC PCF 8.0, element 10146, definition: "Calculating the net income. Calculate the organization's profitability by accounting for Determine overhead and fixed costs [10145] and Determine variable costs [10144]."
// Ours, printed from the slots below, name: "Work out the forecast of profit from sales after all costs"
// Ours, printed from the slots below, definition: "Work out the forecast of profit from sales after all costs, so that the business prepares for the profit from sales after all costs it is likely to see, and learns how far off it was. What is expected is stated by sales budget proposal, which activity 3.4.3.5 computes. The period it is for is stated by sales forecast, which activity 3.4.1.3 computes. It is worked out from sales budget proposal, which activity 3.4.3.2 computes, sales budget proposal, which activity 3.4.3.3 computes and sales budget proposal, which activity 3.4.3.4 computes. What it takes for granted is stated by sales forecast, which activity 3.4.1.3 computes. The certainty is stated by nothing, because no record says how sure the profit figure is. How far off it turned out is seen from money summary, which activity 9.7.2.1 computes. It starts when the sales forecast is computed or Finance opens a budget period. It reads the sales budget proposal record. It is held to the decision rights record. The marketing and sales agent performs it. It computes sales budget proposal."
export const e3_4_3_5: Element = {
  id: "3.4.3.5", level: 4, parent: E3_4_3,
  pcf_id: 10146,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ForecastTemplate, { of: SalesOrder, words: "profit from sales after all costs" }, {
    figure: proposed({ computed: SalesBudgetProposalComputation, from: E3_4_3_5 }, TEMPLATE_DRAFT),
    horizon: proposed({ computed: SalesForecastComputation, from: E3_4_1_3 }, TEMPLATE_DRAFT),
    basis: proposed([{ computed: SalesBudgetProposalComputation, from: E3_4_3_2 }, { computed: SalesBudgetProposalComputation, from: E3_4_3_3 }, { computed: SalesBudgetProposalComputation, from: E3_4_3_4 }], TEMPLATE_DRAFT),
    assumes: proposed({ computed: SalesForecastComputation, from: E3_4_1_3 }, TEMPLATE_DRAFT),
    sure: proposed({ none: "no record says how sure the profit figure is" }, TEMPLATE_DRAFT),
    error: proposed({ computed: MoneySummaryComputation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SalesBudgetProposal, type: "computed", place: "inside", by: SalesBudgetProposalComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: SalesBudgetProposal, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
