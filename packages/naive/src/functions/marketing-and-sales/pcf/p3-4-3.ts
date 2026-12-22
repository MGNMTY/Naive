// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3_1_1_2_1, E3_4, E3_4_1_3, E3_4_3, E3_4_3_1, E3_4_3_2, E3_4_3_3, E3_4_3_4, E3_4_3_5, E3_4_3_6, E3_5 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { BudgetTemplate, CostTemplate, ForecastTemplate, MetricTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const BudgetVarianceComputation = owed("budget-variance", "computation", "a computation with no module yet");
const MarketShareComputation = owed("market-share", "computation", "a computation with no module yet");
const MoneySummaryComputation = owed("money-summary", "computation", "a computation with no module yet");
const SalesBudgetProposalComputation = owed("sales-budget-proposal", "computation", "a computation with no module yet");
const SalesForecastComputation = owed("sales-forecast", "computation", "a computation with no module yet");
const MarketShare = owed("market-share", "record-type", "a derived record type with no module yet");
const SalesBudgetProposal = owed("sales-budget-proposal", "record-type", "a derived record type with no module yet");
const SalesForecast = owed("sales-forecast", "record-type", "a derived record type with no module yet");
const SalesBudgetLineRequest = owed("sales-budget-line", "request", "a request kind with no module yet", "sales budget line");
const MarketingAndSalesAgent = owed("marketing-and-sales-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const BudgetPeriodOpened = owed("budget-period-opened", "trigger", "an event with no module yet", "Finance opens a budget period");
const SalesForecastComputed = owed("sales-forecast-computed", "trigger", "an event with no module yet", "the sales forecast is computed");

// APQC PCF 8.0, element 10131, name: "Establish overall sales budgets"
// APQC PCF 8.0, element 10131, definition: "Setting up a financial plan for the sales function. Calculate the estimated sales revenue and costs, which helps in calculating the overall net profit. Create a sound plan for resource outlay by comparing the forecast with historical data."
// Ours, printed from the slots below, name: "Propose the budget for all sales work"
// Ours, printed from the slots below, definition: "Propose the budget for all sales work, so that what is spent on all sales work is decided before it is spent. What the money is for is stated by sales budget proposal, which activity 3.4.3.6 computes. How much is stated by sales budget proposal, which activity 3.4.3.6 computes. The period it covers is stated by the budget record. What has been spent is seen from budget variance, which activity 9.1.2.5 computes. What follows when it is overspent is stated by nothing, because no record says what follows when sales work costs more than its budget. It is approved, and changed, only by the decision rights record. It starts when the sales forecast is computed or Finance opens a budget period. It reads the sales order, product, budget, sales forecast, market share and money summary records. It is held to the decision rights record. The marketing and sales agent performs it. It raises a sales budget line request. It computes sales budget proposal."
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

// APQC PCF 8.0, element 17682, name: "Calculate product market share"
// APQC PCF 8.0, element 17682, definition: "Determining the percentage of total sales volume in the market for a particular product."
// Ours, printed from the slots below, name: "Work out each metric of each product's share of its market"
// Ours, printed from the slots below, definition: "Work out each metric of each product's share of its market, so that how each product's share of its market is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by sales budget proposal, which activity 3.4.3.1 computes. What is measured is stated by the sales order record and market share, which task 3.1.1.2.1 computes. It is worked out by market share, which task 3.1.1.2.1 computes. The latest reading is sales budget proposal, which activity 3.4.3.1 computes. Later readings are compared with nothing, because no record says which earlier share later ones are compared with. The target, and the bands around it, are stated by nothing, because no record sets a market share to reach. Who answers for it is stated by nothing, because no record names who answers for market share. It starts when the sales forecast is computed or Finance opens a budget period. It reads the market share, product and sales order records. It is held to the decision rights record. The marketing and sales agent performs it. It computes sales budget proposal."
export const e3_4_3_1: Element = {
  id: "3.4.3.1", level: 4, parent: E3_4_3,
  pcf_id: 17682,
  verb: { generic: proposed("combine", TEMPLATE_DRAFT), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: Product, words: "each product's share of its market" }, {
    question: proposed({ computed: SalesBudgetProposalComputation, from: E3_4_3_1 }, TEMPLATE_DRAFT),
    measured: proposed([{ record: SalesOrder }, { computed: MarketShareComputation, from: E3_1_1_2_1 }], TEMPLATE_DRAFT),
    calculation: proposed({ computed: MarketShareComputation, from: E3_1_1_2_1 }, TEMPLATE_DRAFT),
    latest: proposed({ computed: SalesBudgetProposalComputation, from: E3_4_3_1 }, TEMPLATE_DRAFT),
    baseline: proposed({ none: "no record says which earlier share later ones are compared with" }, TEMPLATE_DRAFT),
    target: proposed({ none: "no record sets a market share to reach" }, TEMPLATE_DRAFT),
    owner: proposed({ none: "no record names who answers for market share" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SalesBudgetProposal, type: "computed", place: "inside", by: SalesBudgetProposalComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MarketShare, place: "inside" },
    { record: Product, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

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

// APQC PCF 8.0, element 10145, name: "Determine overhead and fixed costs"
// APQC PCF 8.0, element 10145, definition: "Calculating the overhead costs associated with selling the organization's products/services. Determine fixed costs that are not directly related to the volume of products/services processed or the sale of these offerings (e.g., expense over machinery and equipment)."
// Ours, printed from the slots below, name: "Work out the cost of staying open for sales even when nothing sells"
// Ours, printed from the slots below, definition: "Work out the cost of staying open for sales even when nothing sells, so that the business knows what staying open for sales even when nothing sells really takes, and whether it is worth it. The amount is stated by sales budget proposal, which activity 3.4.3.4 computes. What makes it go up or down is stated by nothing, because no record says what makes the steady costs of selling change. What it buys is stated by nothing, because no record ties the steady costs of selling to what they buy. What it is charged to is stated by the budget record. What is done about it is stated by sales budget proposal, which activity 3.4.3.6 computes. It starts when the sales forecast is computed or Finance opens a budget period. It reads the money summary record. It is held to the decision rights record. The marketing and sales agent performs it. It computes sales budget proposal."
export const e3_4_3_4: Element = {
  id: "3.4.3.4", level: 4, parent: E3_4_3,
  pcf_id: 10145,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CostTemplate, { of: E3_5, words: "staying open for sales even when nothing sells" }, {
    amount: proposed({ computed: SalesBudgetProposalComputation, from: E3_4_3_4 }, TEMPLATE_DRAFT),
    cause: proposed({ none: "no record says what makes the steady costs of selling change" }, TEMPLATE_DRAFT),
    buys: proposed({ none: "no record ties the steady costs of selling to what they buy" }, TEMPLATE_DRAFT),
    charged_to: proposed({ record: Budget }, TEMPLATE_DRAFT),
    answer: proposed({ computed: SalesBudgetProposalComputation, from: E3_4_3_6 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SalesBudgetProposal, type: "computed", place: "inside", by: SalesBudgetProposalComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: MoneySummary, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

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

// APQC PCF 8.0, element 10147, name: "Create budget"
// APQC PCF 8.0, element 10147, definition: "Creating a plan in measurable terms for the financial outlay that best captures resource allocation for the sales forecast. Consider the outlay of capital, HR, raw materials, and provisions needed to reach sales targets."
// Ours, printed from the slots below, name: "Ask for the budget for the people, tools and supplies that sales targets need"
// Ours, printed from the slots below, definition: "Ask for the budget for the people, tools and supplies that sales targets need, so that what is spent on the people, tools and supplies that sales targets need is decided before it is spent. What the money is for is stated by sales budget proposal, which activity 3.4.3.6 computes. How much is stated by sales budget proposal, which activity 3.4.3.6 computes and a sales budget line request that activity 3.4.3.6 raises. The period it covers is stated by the budget record. What has been spent is seen from budget variance, which activity 9.1.2.5 computes. What follows when it is overspent is stated by nothing, because no record says what follows when sales work costs more than its budget. It is approved, and changed, only by the decision rights record. It starts when the sales forecast is computed or Finance opens a budget period. It reads the sales budget proposal, sales forecast and budget records. It is held to the decision rights record. The marketing and sales agent performs it. It raises a sales budget line request. It computes sales budget proposal."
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
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SalesBudgetProposal, place: "inside" },
    { record: SalesForecast, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E3_4_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to reach sales targets", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
