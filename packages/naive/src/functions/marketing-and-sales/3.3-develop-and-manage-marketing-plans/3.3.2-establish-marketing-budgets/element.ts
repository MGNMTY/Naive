import { BUSINESS } from "../../../../core/element-id.ts";
import { E3_3, E3_3_2_2 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { BudgetTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { BudgetPeriodOpened, MarketingAndSalesAgent, MarketingBudgetLineRequest, MarketingCosts, MarketingCostsComputation, MarketingRoi, MarketingRoiComputation } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { Campaign } from "../../../../records/types/campaign.record.ts";
import { Channel } from "../../../../records/types/channel.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MarketingPlan } from "../../../../records/types/marketing-plan.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";

const MarketingPlanObjectivesApproved = owed("marketing-plan-objectives-approved", "trigger", "an event with no module yet", "the marketing plan's objectives are approved");

// APQC PCF 8.0, element 10149, name: "Establish marketing budgets"
// APQC PCF 8.0, element 10149, definition: "Creating a budget for the organization's marketing efforts, in line with the business- wide strategic outlook. Create a plan to distribute resources for achieving the marketing strategy in light of the overall business strategy. Make cost assumptions; calculate the estimated total revenue from the marketing activities against the costs/expenses of these activities. Forecast the return on investment. Attribute costs to the appropriate marketing activities such as promotional campaigns, advertising, marketing communications, PR campaigns, personnel, and office space. Enlist the financial and marketing functions."
// Ours, printed from the slots below, name: "Work out and ask for the budget for marketing as a whole"
// Ours, printed from the slots below, definition: "Work out and ask for the budget for marketing as a whole, so that what is spent on marketing as a whole is decided before it is spent. What the money is for is stated by the marketing plan record. How much is stated by the marketing plan record and the budget record. The period it covers is stated by the marketing plan record and the budget record. What has been spent is seen from marketing costs, which activity 3.3.2.2 computes. What follows when it is overspent is stated by nothing, because no record says what follows when marketing spends more than it was given. It is approved, and changed, only by the decision rights record. It starts when the marketing plan's objectives are approved or Finance opens a budget period. It reads the marketing plan, goal, budget, channel, campaign and money summary records. It is held to the decision rights record. The marketing and sales agent performs it. It writes the marketing plan and decision record records. It raises a marketing budget line request. It computes marketing costs and marketing roi."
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
    { record: DecisionRecord, type: "stored", place: "inside" },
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
