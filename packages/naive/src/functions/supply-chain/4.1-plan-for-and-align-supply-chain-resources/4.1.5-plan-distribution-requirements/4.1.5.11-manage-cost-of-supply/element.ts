import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CostTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { DistributionNetworkDecision, LandedCost, LandedCostComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_1_5, E4_1_5_11 } from "../../../handles.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { PurchaseOrder } from "../../../../../records/types/purchase-order.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";

// APQC PCF 8.0, element 10262, name: "Manage cost of supply"
// APQC PCF 8.0, element 10262, definition: "Managing all expenses to provide products/services in the market. Estimate the overall cost of supplying of products/inventory, including the cost distributing it through various partners and channels. Consider the cost of all the logistical processes that occur from the moment a product is ready to be dispatched to the time it reaches the destination."
// Ours, printed from the slots below, name: "Manage the cost of getting each item to where it is needed"
// Ours, printed from the slots below, definition: "Manage the cost of getting each item to where it is needed, so that the business knows what getting each item to where it is needed really takes, and whether it is worth it. The amount is stated by landed cost, which activity 4.1.5.11 computes. What makes it go up or down is stated by the purchase order record and the shipment record. What it buys is stated by the shipment record. What it is charged to is stated by the ledger account record. What is done about it is stated by the distribution network decision. It starts when a demand forecast is recorded, a destination is added, a partner is added or dispatch plan attainment falls below its line. It reads the purchase order and shipment records. It is held to the function switch record. The supply chain agent performs it. It computes landed cost."
export const e4_1_5_11: Element = {
  id: "4.1.5.11", level: 4, parent: E4_1_5,
  pcf_id: 10262,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CostTemplate, { of: Shipment, words: "getting each item to where it is needed" }, {
    amount: proposed({ computed: LandedCostComputation, from: E4_1_5_11 }, TEMPLATE_DRAFT),
    cause: proposed([{ record: PurchaseOrder }, { record: Shipment }], TEMPLATE_DRAFT),
    buys: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    charged_to: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    answer: proposed({ decision: DistributionNetworkDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LandedCost, type: "computed", place: "inside", by: LandedCostComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PurchaseOrder, place: "inside" },
    { record: Shipment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
