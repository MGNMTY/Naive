import { E3_4_3, E3_4_3_4, E3_4_3_6, E3_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CostTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, SalesBudgetProposal, SalesBudgetProposalComputation } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";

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
