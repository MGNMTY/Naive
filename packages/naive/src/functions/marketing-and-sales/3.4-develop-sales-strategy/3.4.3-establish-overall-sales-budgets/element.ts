import { BUSINESS } from "../../../../core/element-id.ts";
import { E3_4, E3_4_3_6 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { BudgetTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { BudgetPeriodOpened, BudgetVarianceComputation, MarketShare, MarketingAndSalesAgent, SalesBudgetLineRequest, SalesBudgetProposal, SalesBudgetProposalComputation, SalesForecast, SalesForecastComputed } from "../../../shared/owed.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";

// APQC PCF 8.0, element 10131, name: "Establish overall sales budgets"
// APQC PCF 8.0, element 10131, definition: "Setting up a financial plan for the sales function. Calculate the estimated sales revenue and costs, which helps in calculating the overall net profit. Create a sound plan for resource outlay by comparing the forecast with historical data."
// Ours, printed from the slots below, name: "Propose the budget for all sales work"
// Ours, printed from the slots below, definition: "Propose the budget for all sales work, so that what is spent on all sales work is decided before it is spent. What the money is for is stated by sales budget proposal, which activity 3.4.3.6 computes. How much is stated by sales budget proposal, which activity 3.4.3.6 computes. The period it covers is stated by the budget record. What has been spent is seen from budget variance, which activity 9.1.2.5 computes. What follows when it is overspent is stated by nothing, because no record says what follows when sales work costs more than its budget. It is approved, and changed, only by the decision rights record. It starts when the sales forecast is computed or Finance opens a budget period. It reads the sales order, product, budget, sales forecast, market share and money summary records. It is held to the decision rights record. The marketing and sales agent performs it. It writes the request record. It raises a sales budget line request. It computes sales budget proposal."
export const e3_4_3: Element = {
  id: "3.4.3", level: 3, parent: E3_4,
  pcf_id: 10131,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("propose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(BudgetTemplate, { of: Budget, words: "all sales work" }, {
    for: proposed({ computed: SalesBudgetProposalComputation, from: E3_4_3_6 }, TEMPLATE_DRAFT),
    amount: proposed({ computed: SalesBudgetProposalComputation, from: E3_4_3_6 }, TEMPLATE_DRAFT),
    period: proposed({ record: Budget }, TEMPLATE_DRAFT),
    spent: proposed({ computed: BudgetVarianceComputation }, TEMPLATE_DRAFT),
    over: proposed({ none: "no record says what follows when sales work costs more than its budget" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Request, type: "stored", place: "inside" },
    { record: SalesBudgetProposal, type: "computed", place: "inside", by: SalesBudgetProposalComputation },
    { record: SalesBudgetLineRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: SalesOrder, place: "inside" },
    { record: Product, place: "inside" },
    { record: Budget, place: "inside" },
    { record: SalesForecast, place: "inside" },
    { record: MarketShare, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: SalesForecastComputed },
    { kind: "event", ref: BudgetPeriodOpened },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
