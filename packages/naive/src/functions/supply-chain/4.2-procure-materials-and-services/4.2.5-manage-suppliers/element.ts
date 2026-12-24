import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_7_3, E13_8_10, E13_8_5, E13_8_6 } from "../../../capabilities/handles.ts";
import { E12_4_4 } from "../../../external-relationships/handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { RelationshipTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E11_1_2, E11_4_5 } from "../../../risk-and-compliance/handles.ts";
import { DeliveredQuality, DeliveredQualityComputation, FreeStockAtReorderPoint, FunctionSwitchControl, StockPosition, SupplierContract, SupplierPerformance, SupplierPerformanceComputation, SupplierStatusDecision, SupplyChainAgent } from "../../../shared/owed.ts";
import { E4_1_1, E4_2, E4_2_1, E4_2_2, E4_2_3, E4_2_5_2 } from "../../handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Inspection } from "../../../../records/types/inspection.record.ts";
import { InventoryItem } from "../../../../records/types/inventory-item.record.ts";
import { PurchaseOrder } from "../../../../records/types/purchase-order.record.ts";
import { Requisition } from "../../../../records/types/requisition.record.ts";
import { Shipment } from "../../../../records/types/shipment.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";

const SupplierReviewDue = owed("supplier-review-due", "trigger", "a schedule with no module yet", "a supplier's review date arrives");
const DeliveryLate = owed("delivery-late", "trigger", "an event with no module yet", "a delivery is late");
const DeliveryRejected = owed("delivery-rejected", "trigger", "an event with no module yet", "a delivery is rejected");

// APQC PCF 8.0, element 10280, name: "Manage suppliers"
// APQC PCF 8.0, element 10280, definition: "Collecting and analyzing new information in order to track and rate suppliers through a supplier information management system."
// Ours, printed from the slots below, name: "Manage the relationship with each approved supplier"
// Ours, printed from the slots below, definition: "Manage the relationship with each approved supplier, so that each approved supplier and the business both keep getting what they stay for. The other side is stated by the supplier record. What the business gets from it is stated by the supplier record. What the business owes them is stated by the supplier contract record and the purchase order record. Who speaks to them, and how often, is stated by nothing, because the supplier record names no person to speak to. What has passed between them is stated by the purchase order record and the shipment record. How it stands now is seen from supplier performance, which activity 4.2.5.2 computes. It starts when a supplier's review date arrives, a delivery is late, a delivery is rejected or free stock reaches a reorder point. It reads the purchase order, shipment, inspection, inventory item, stock position and support case records. It is held to the function switch and decision rights records. The supply chain agent performs it. It writes the supplier and requisition records. It records the supplier status decision. It computes supplier performance and delivered quality."
export const e4_2_5: Element = {
  id: "4.2.5", level: 3, parent: E4_2,
  pcf_id: 10280,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.26), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RelationshipTemplate, { of: Supplier, words: "each approved supplier" }, {
    party: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    gives: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    owed: proposed([{ record: SupplierContract }, { record: PurchaseOrder }], TEMPLATE_DRAFT),
    contact: proposed({ none: "the supplier record names no person to speak to" }, TEMPLATE_DRAFT),
    history: proposed([{ record: PurchaseOrder }, { record: Shipment }], TEMPLATE_DRAFT),
    health: proposed({ computed: SupplierPerformanceComputation, from: E4_2_5_2 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Supplier, type: "stored", place: "inside" },
    { record: Requisition, type: "stored", place: "inside" },
    { record: SupplierPerformance, type: "computed", place: "inside", by: SupplierPerformanceComputation },
    { record: DeliveredQuality, type: "computed", place: "inside", by: DeliveredQualityComputation },
    { record: SupplierStatusDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: PurchaseOrder, place: "inside" },
    { record: Shipment, place: "inside" },
    { record: Inspection, place: "inside" },
    { record: InventoryItem, place: "inside" },
    { record: StockPosition, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: SupplierReviewDue },
    { kind: "event", ref: DeliveryLate },
    { kind: "event", ref: DeliveryRejected },
    { kind: "event", ref: FreeStockAtReorderPoint },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("track", DEFINITION_CUE, 0.88, ["grounded"]),
  arrows: proposed([{"to":E4_2_3,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E4_2_1,"kind":"input"},{"to":E4_2_2,"kind":"input"},{"to":E4_1_1,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E11_1_2,"kind":"input"},{"to":E11_4_5,"kind":"input"},{"to":E12_4_4,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
