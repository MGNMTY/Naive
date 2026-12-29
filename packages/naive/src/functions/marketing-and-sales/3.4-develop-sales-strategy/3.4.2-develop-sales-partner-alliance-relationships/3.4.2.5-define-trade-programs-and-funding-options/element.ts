import { E3_4_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { BudgetTemplate, ProgramTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { Campaign } from "../../../../../records/types/campaign.record.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";

// APQC PCF 8.0, element 11521, name: "Define trade programs and funding options"
// APQC PCF 8.0, element 11521, definition: "Establishing business-to-business marketing campaigns and financial incentives for wholesalers, dealers, distributors and other intermediaries that the company uses to distribute its products or services."
// Ours, printed from the slots below, name: "Define the program for offers and rewards that win over resellers"
// Ours, printed from the slots below, definition: "Define the program for offers and rewards that win over resellers, so that the separate work on offers and rewards that win over resellers adds up to one lasting benefit. The benefit it serves is stated by the campaign record. The work it holds together is stated by the campaign record. Who takes part is stated by the campaign record and the customer account record. The rules it runs by are stated by the campaign record. The money it may use is stated by the campaign record and the budget record. Whether the benefit comes is seen from the campaign record. It is changed or ended only by the decision rights record. Its other object is the budget for offers and rewards to resellers, so that what is spent on offers and rewards to resellers is decided before it is spent. What the money is for is stated by the campaign record. How much is stated by the campaign record. The period it covers is stated by the campaign record. What has been spent is seen from nothing, because no record splits spending by reseller offer yet. What follows when it is overspent is stated by nothing, because no record says what follows when a reseller offer costs more than planned. It is approved, and changed, only by the decision rights record. It starts when the customer account record is written. It reads the budget, channel, product and customer account records. It is held to the publication policy and decision rights records. The marketing and sales agent performs it. It writes the campaign record."
export const e3_4_2_5: Element = {
  id: "3.4.2.5", level: 4, parent: E3_4_2,
  pcf_id: 11521,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProgramTemplate, { of: Campaign, words: "offers and rewards that win over resellers" }, {
    benefit: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    work: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    members: proposed([{ record: Campaign }, { record: CustomerAccount }], TEMPLATE_DRAFT),
    rules: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    cost: proposed([{ record: Campaign }, { record: Budget }], TEMPLATE_DRAFT),
    progress: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(BudgetTemplate, { of: Campaign, words: "offers and rewards to resellers" }, {
      for: proposed({ record: Campaign }, TEMPLATE_DRAFT),
      amount: proposed({ record: Campaign }, TEMPLATE_DRAFT),
      period: proposed({ record: Campaign }, TEMPLATE_DRAFT),
      spent: proposed({ none: "no record splits spending by reseller offer yet" }, TEMPLATE_DRAFT),
      over: proposed({ none: "no record says what follows when a reseller offer costs more than planned" }, TEMPLATE_DRAFT),
      approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: Campaign, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Budget, place: "inside" },
    { record: Channel, place: "inside" },
    { record: Product, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
