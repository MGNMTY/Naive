import { E3_3_2, E3_3_2_2, E3_3_2_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { BudgetTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, MarketingBudgetLineRequest, MarketingCosts, MarketingCostsComputation } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { Campaign } from "../../../../../records/types/campaign.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { MarketingPlan } from "../../../../../records/types/marketing-plan.record.ts";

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
