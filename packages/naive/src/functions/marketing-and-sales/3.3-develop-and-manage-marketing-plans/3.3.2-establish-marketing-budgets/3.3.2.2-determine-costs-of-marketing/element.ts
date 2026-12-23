import { E3_3_2, E3_3_2_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CostTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, MarketingCosts, MarketingCostsComputation } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { Campaign } from "../../../../../records/types/campaign.record.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { MarketingPlan } from "../../../../../records/types/marketing-plan.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";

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
