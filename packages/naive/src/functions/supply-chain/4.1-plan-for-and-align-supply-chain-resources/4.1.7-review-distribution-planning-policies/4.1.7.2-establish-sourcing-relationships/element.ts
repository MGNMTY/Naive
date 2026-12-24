import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RelationshipTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CarrierPerformanceComputation, DistributionNetworkDecision, SourcingRelationshipRequest, SupplierContract, SupplierPerformanceComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_1_7, E4_1_7_2, E4_2_5_2, E4_4_4_2 } from "../../../handles.ts";
import { PurchaseOrder } from "../../../../../records/types/purchase-order.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 10265, name: "Establish sourcing relationships"
// APQC PCF 8.0, element 10265, definition: "Establishing relationships with transportation/distribution sources in order to ensure an effective distribution network and strategy. Screen and evaluate various sources available to pick out the best among them."
// Ours, printed from the slots below, name: "Start the relationship with each new carrier or warehouse"
// Ours, printed from the slots below, definition: "Start the relationship with each new carrier or warehouse, so that each new carrier or warehouse and the business both keep getting what they stay for. The other side is stated by the supplier record. What the business gets from it is stated by a sourcing relationship request that activity 4.1.7.2 raises. What the business owes them is stated by the supplier contract record. Who speaks to them, and how often, is stated by nothing, because the supplier record names no person to speak to. What has passed between them is stated by the purchase order record and the shipment record. How it stands now is seen from supplier performance, which activity 4.2.5.2 computes and carrier performance, which activity 4.4.4.2 computes. It starts when the distribution network decision is taken. It reads the distribution network and supplier records. It is held to the function switch and decision rights records. The supply chain agent performs it. It raises a sourcing relationship request."
export const e4_1_7_2: Element = {
  id: "4.1.7.2", level: 4, parent: E4_1_7,
  pcf_id: 10265,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.52), content: proposed("start", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RelationshipTemplate, { of: Supplier, words: "each new carrier or warehouse" }, {
    party: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    gives: proposed({ request: SourcingRelationshipRequest, raised_by: E4_1_7_2 }, TEMPLATE_DRAFT),
    owed: proposed({ record: SupplierContract }, TEMPLATE_DRAFT),
    contact: proposed({ none: "the supplier record names no person to speak to" }, TEMPLATE_DRAFT),
    history: proposed([{ record: PurchaseOrder }, { record: Shipment }], TEMPLATE_DRAFT),
    health: proposed([{ computed: SupplierPerformanceComputation, from: E4_2_5_2 }, { computed: CarrierPerformanceComputation, from: E4_4_4_2 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SourcingRelationshipRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: DistributionNetworkDecision, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure an effective distribution network", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
