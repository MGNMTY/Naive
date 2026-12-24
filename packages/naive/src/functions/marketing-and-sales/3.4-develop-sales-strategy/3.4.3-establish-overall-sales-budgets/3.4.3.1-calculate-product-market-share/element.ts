import { E3_1_1_2_1, E3_4_3, E3_4_3_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { MetricTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketShare, MarketShareComputation, MarketingAndSalesAgent, SalesBudgetProposal, SalesBudgetProposalComputation } from "../../../../shared/owed.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";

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
