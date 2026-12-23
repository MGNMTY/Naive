// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3_3, E3_3_2, E3_3_2_2, E3_3_2_3, E3_3_2_4 } from "./handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, BudgetTemplate, CostTemplate, ForecastTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { Campaign } from "../../../records/types/campaign.record.ts";
import { Channel } from "../../../records/types/channel.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MarketingPlan } from "../../../records/types/marketing-plan.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const MarketingCostsComputation = owed("marketing-costs", "computation", "a computation with no module yet");
const MarketingRoiComputation = owed("marketing-roi", "computation", "a computation with no module yet");
const MoneySummaryComputation = owed("money-summary", "computation", "a computation with no module yet");
const MarketingCosts = owed("marketing-costs", "record-type", "a derived record type with no module yet");
const MarketingRoi = owed("marketing-roi", "record-type", "a derived record type with no module yet");
const MarketingBudgetLineRequest = owed("marketing-budget-line", "request", "a request kind with no module yet", "marketing budget line");
const MarketingAndSalesAgent = owed("marketing-and-sales-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const BudgetPeriodOpened = owed("budget-period-opened", "trigger", "an event with no module yet", "Finance opens a budget period");
const MarketingPlanObjectivesApproved = owed("marketing-plan-objectives-approved", "trigger", "an event with no module yet", "the marketing plan's objectives are approved");

// APQC PCF 8.0, element 10149, name: "Establish marketing budgets"
// APQC PCF 8.0, element 10149, definition: "Creating a budget for the organization's marketing efforts, in line with the business- wide strategic outlook. Create a plan to distribute resources for achieving the marketing strategy in light of the overall business strategy. Make cost assumptions; calculate the estimated total revenue from the marketing activities against the costs/expenses of these activities. Forecast the return on investment. Attribute costs to the appropriate marketing activities such as promotional campaigns, advertising, marketing communications, PR campaigns, personnel, and office space. Enlist the financial and marketing functions."
// Ours, printed from the slots below, name: "Work out and ask for the budget for marketing as a whole"
// Ours, printed from the slots below, definition: "Work out and ask for the budget for marketing as a whole, so that what is spent on marketing as a whole is decided before it is spent. What the money is for is stated by the marketing plan record. How much is stated by the marketing plan record and the budget record. The period it covers is stated by the marketing plan record and the budget record. What has been spent is seen from marketing costs, which activity 3.3.2.2 computes. What follows when it is overspent is stated by nothing, because no record says what follows when marketing spends more than it was given. It is approved, and changed, only by the decision rights record. It starts when the marketing plan's objectives are approved or Finance opens a budget period. It reads the marketing plan, goal, budget, channel, campaign and money summary records. It is held to the decision rights record. The marketing and sales agent performs it. It writes the marketing plan record. It raises a marketing budget line request. It computes marketing costs and marketing roi."
export const e3_3_2: Element = {
  id: "3.3.2", level: 3, parent: E3_3,
  pcf_id: 10149,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("work out and ask for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(BudgetTemplate, { of: MarketingPlan, words: "marketing as a whole" }, {
    for: proposed({ record: MarketingPlan }, TEMPLATE_DRAFT),
    amount: proposed([{ record: MarketingPlan }, { record: Budget }], TEMPLATE_DRAFT),
    period: proposed([{ record: MarketingPlan }, { record: Budget }], TEMPLATE_DRAFT),
    spent: proposed({ computed: MarketingCostsComputation, from: E3_3_2_2 }, TEMPLATE_DRAFT),
    over: proposed({ none: "no record says what follows when marketing spends more than it was given" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: MarketingPlan, type: "stored", place: "inside" },
    { record: MarketingCosts, type: "computed", place: "inside", by: MarketingCostsComputation },
    { record: MarketingRoi, type: "computed", place: "inside", by: MarketingRoiComputation },
    { record: MarketingBudgetLineRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: MarketingPlan, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Channel, place: "inside" },
    { record: Campaign, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: MarketingPlanObjectivesApproved },
    { kind: "event", ref: BudgetPeriodOpened },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10155, name: "Confirm marketing alignment to business strategy"
// APQC PCF 8.0, element 10155, definition: "Ensuring corroboration of the marketing strategy and the organizational strategy. Ensure the organization's marketing strategy/plan aligns with the overall business strategy. Fine-tune the marketing plan according to the organizational strategy."
// Ours, printed from the slots below, name: "Carry out the assessment of the marketing plan's fit with the business's strategy"
// Ours, printed from the slots below, definition: "Carry out the assessment of the marketing plan's fit with the business's strategy, so that whether the marketing plan's fit with the business's strategy is good enough is known from evidence, and something is done about it. What is looked at is stated by the marketing plan record. It is held against the goal record. The evidence is stated by the marketing plan record. What was found is stated by the marketing plan record. Who judges is stated by the decision rights record. What is done about it is stated by the marketing plan record. It starts when the marketing plan's objectives are approved or Finance opens a budget period. It reads the marketing plan and goal records. It is held to the decision rights record. The marketing and sales agent performs it. It writes the marketing plan record."
export const e3_3_2_1: Element = {
  id: "3.3.2.1", level: 4, parent: E3_3_2,
  pcf_id: 10155,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.58), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: MarketingPlan, words: "the marketing plan's fit with the business's strategy" }, {
    of: proposed({ record: MarketingPlan }, TEMPLATE_DRAFT),
    against: proposed({ record: Goal }, TEMPLATE_DRAFT),
    evidence: proposed({ record: MarketingPlan }, TEMPLATE_DRAFT),
    found: proposed({ record: MarketingPlan }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ record: MarketingPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MarketingPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MarketingPlan, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10156, name: "Determine costs of marketing"
// APQC PCF 8.0, element 10156, definition: "Calculating the total cost of marketing the organization's portfolio of products/services. Calculate the total outlay needed for promoting, selling, and delivering the organization's products/services to customers. Account for all costs to acquire customers and sustain a relationship with them. Include the expenses needed for promotional actives, warehousing, transactional costs, and distribution of the organization's offering."
// Ours, printed from the slots below, name: "Work out the cost of marketing"
// Ours, printed from the slots below, definition: "Work out the cost of marketing, so that the business knows what marketing really takes, and whether it is worth it. The amount is stated by marketing costs, which activity 3.3.2.2 computes. What makes it go up or down is stated by the channel record and the campaign record. What it buys is stated by the channel record and the campaign record. What it is charged to is stated by the budget record. What is done about it is stated by the marketing plan record. It starts when the marketing plan's objectives are approved or Finance opens a budget period. It reads the channel, campaign and money summary records. It is held to the decision rights record. The marketing and sales agent performs it. It computes marketing costs."
export const e3_3_2_2: Element = {
  id: "3.3.2.2", level: 4, parent: E3_3_2,
  pcf_id: 10156,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CostTemplate, { of: E3_3_2_2, words: "marketing" }, {
    amount: proposed({ computed: MarketingCostsComputation, from: E3_3_2_2 }, TEMPLATE_DRAFT),
    cause: proposed([{ record: Channel }, { record: Campaign }], TEMPLATE_DRAFT),
    buys: proposed([{ record: Channel }, { record: Campaign }], TEMPLATE_DRAFT),
    charged_to: proposed({ record: Budget }, TEMPLATE_DRAFT),
    answer: proposed({ record: MarketingPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MarketingCosts, type: "computed", place: "inside", by: MarketingCostsComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: Campaign, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10157, name: "Create marketing budget"
// APQC PCF 8.0, element 10157, definition: "Estimating the outlay required for promoting, selling, and distributing the products/services of the organization. Add up the expenses of all activities necessitated in marketing, such as promotional campaigns, advertising, marketing communications, PR campaigns, employing skilled personnel, and office space."
// Ours, printed from the slots below, name: "Draw up the budget for the campaigns, channels and staff in the marketing plan"
// Ours, printed from the slots below, definition: "Draw up the budget for the campaigns, channels and staff in the marketing plan, so that what is spent on the campaigns, channels and staff in the marketing plan is decided before it is spent. What the money is for is stated by the marketing plan record and the campaign record. How much is stated by the marketing plan record and a marketing budget line request that activity 3.3.2.3 raises. The period it covers is stated by the marketing plan record. What has been spent is seen from marketing costs, which activity 3.3.2.2 computes. What follows when it is overspent is stated by nothing, because no record says which campaign or channel is cut first when the money runs out. It is approved, and changed, only by the decision rights record. It starts when the marketing costs record is written. It reads the marketing plan, marketing costs and budget records. It is held to the decision rights record. The marketing and sales agent performs it. It writes the marketing plan record. It raises a marketing budget line request."
export const e3_3_2_3: Element = {
  id: "3.3.2.3", level: 4, parent: E3_3_2,
  pcf_id: 10157,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.56), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(BudgetTemplate, { of: Campaign, words: "the campaigns, channels and staff in the marketing plan" }, {
    for: proposed([{ record: MarketingPlan }, { record: Campaign }], TEMPLATE_DRAFT),
    amount: proposed([{ record: MarketingPlan }, { request: MarketingBudgetLineRequest, raised_by: E3_3_2_3 }], TEMPLATE_DRAFT),
    period: proposed({ record: MarketingPlan }, TEMPLATE_DRAFT),
    spent: proposed({ computed: MarketingCostsComputation, from: E3_3_2_2 }, TEMPLATE_DRAFT),
    over: proposed({ none: "no record says which campaign or channel is cut first when the money runs out" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: MarketingPlan, type: "stored", place: "inside" },
    { record: MarketingBudgetLineRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MarketingPlan, place: "inside" },
    { record: MarketingCosts, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E3_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 17683, name: "Determine projected ROI for marketing investment"
// APQC PCF 8.0, element 17683, definition: "Estimating how much profit the company would generate for its expenses on marketing . Forecasted return on investment, used as a metric to gauge the efficiency of marketing, is beneficial in revising marketing budgets and adjusting costs to improve the overall yield."
// Ours, printed from the slots below, name: "Make the forecast of return on marketing spending"
// Ours, printed from the slots below, definition: "Make the forecast of return on marketing spending, so that the business prepares for the return on marketing spending it is likely to see, and learns how far off it was. What is expected is stated by marketing roi, which activity 3.3.2.4 computes. The period it is for is stated by the marketing plan record. It is worked out from marketing costs, which activity 3.3.2.2 computes, the marketing plan record and money summary, which activity 9.7.2.1 computes. What it takes for granted is stated by nothing, because no record says what the expected return takes for granted. The certainty is stated by nothing, because no record says how sure the expected return is. How far off it turned out is seen from nothing, because no record compares the return expected with the return that came. It starts when the marketing plan record is written or the marketing costs record is written. It reads the marketing plan, marketing costs and money summary records. It is held to the decision rights record. The marketing and sales agent performs it. It computes marketing roi."
export const e3_3_2_4: Element = {
  id: "3.3.2.4", level: 4, parent: E3_3_2,
  pcf_id: 17683,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.52), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ForecastTemplate, { of: E3_3_2_4, words: "return on marketing spending" }, {
    figure: proposed({ computed: MarketingRoiComputation, from: E3_3_2_4 }, TEMPLATE_DRAFT),
    horizon: proposed({ record: MarketingPlan }, TEMPLATE_DRAFT),
    basis: proposed([{ computed: MarketingCostsComputation, from: E3_3_2_2 }, { record: MarketingPlan }, { computed: MoneySummaryComputation }], TEMPLATE_DRAFT),
    assumes: proposed({ none: "no record says what the expected return takes for granted" }, TEMPLATE_DRAFT),
    sure: proposed({ none: "no record says how sure the expected return is" }, TEMPLATE_DRAFT),
    error: proposed({ none: "no record compares the return expected with the return that came" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MarketingRoi, type: "computed", place: "inside", by: MarketingRoiComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MarketingPlan, place: "inside" },
    { record: MarketingCosts, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
