import { E3_4_3, E3_4_3_6 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { BudgetTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BudgetVarianceComputation, MarketingAndSalesAgent, SalesBudgetLineRequest, SalesBudgetProposal, SalesBudgetProposalComputation, SalesForecast } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";

// APQC PCF 8.0, element 10147, name: "Create budget"
// APQC PCF 8.0, element 10147, definition: "Creating a plan in measurable terms for the financial outlay that best captures resource allocation for the sales forecast. Consider the outlay of capital, HR, raw materials, and provisions needed to reach sales targets."
// Ours, printed from the slots below, name: "Ask for the budget for the people, tools and supplies that sales targets need"
// Ours, printed from the slots below, definition: "Ask for the budget for the people, tools and supplies that sales targets need, so that what is spent on the people, tools and supplies that sales targets need is decided before it is spent. What the money is for is stated by sales budget proposal, which activity 3.4.3.6 computes. How much is stated by sales budget proposal, which activity 3.4.3.6 computes and a sales budget line request that activity 3.4.3.6 raises. The period it covers is stated by the budget record. What has been spent is seen from budget variance, which activity 9.1.2.5 computes. What follows when it is overspent is stated by nothing, because no record says what follows when sales work costs more than its budget. It is approved, and changed, only by the decision rights record. It starts when the sales forecast is computed or Finance opens a budget period. It reads the sales budget proposal, sales forecast, budget and sales order records. It is held to the decision rights record. The marketing and sales agent performs it. It writes the request record. It raises a sales budget line request. It computes sales budget proposal."
export const e3_4_3_6: Element = {
  id: "3.4.3.6", level: 4, parent: E3_4_3,
  pcf_id: 10147,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("ask for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(BudgetTemplate, { of: Budget, words: "the people, tools and supplies that sales targets need" }, {
    for: proposed({ computed: SalesBudgetProposalComputation, from: E3_4_3_6 }, TEMPLATE_DRAFT),
    amount: proposed([{ computed: SalesBudgetProposalComputation, from: E3_4_3_6 }, { request: SalesBudgetLineRequest, raised_by: E3_4_3_6 }], TEMPLATE_DRAFT),
    period: proposed({ record: Budget }, TEMPLATE_DRAFT),
    spent: proposed({ computed: BudgetVarianceComputation }, TEMPLATE_DRAFT),
    over: proposed({ none: "no record says what follows when sales work costs more than its budget" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SalesBudgetProposal, type: "computed", place: "inside", by: SalesBudgetProposalComputation },
    { record: SalesBudgetLineRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SalesBudgetProposal, place: "inside" },
    { record: SalesForecast, place: "inside" },
    { record: Budget, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E3_4_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to reach sales targets", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
