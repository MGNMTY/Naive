import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_7_3 } from "../../../capabilities/handles.ts";
import { E9_11_7, E9_1_3, E9_1_4, E9_1_5, E9_3_2, E9_3_4, E9_6_1, E9_7_2 } from "../../../finance/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { OrderTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { FunctionSwitchControl, PayRequest, SendPurchaseOrderRequest, SourcingPolicyAndItsControlsControl, SupplierContract, SupplyChainAgent } from "../../../shared/owed.ts";
import { E4, E4_2, E4_4_2, E4_4_3 } from "../../handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { InventoryItem } from "../../../../records/types/inventory-item.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { ProcurementPlan } from "../../../../records/types/procurement-plan.record.ts";
import { PurchaseOrder } from "../../../../records/types/purchase-order.record.ts";
import { RequestForQuotation } from "../../../../records/types/request-for-quotation.record.ts";
import { Requisition } from "../../../../records/types/requisition.record.ts";
import { Shipment } from "../../../../records/types/shipment.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";

const RequisitionRaised = owed("requisition-raised", "trigger", "an event with no module yet", "a requisition is raised");
const SupplierConfirmedDate = owed("supplier-confirmed-date", "trigger", "an event with no module yet", "a supplier confirms a date");
const SupplierMissedDate = owed("supplier-missed-date", "trigger", "an event with no module yet", "a supplier misses a date");
const ReceiptArrived = owed("receipt-arrived", "trigger", "an event with no module yet", "a receipt arrives");
const InvoiceArrived = owed("invoice-arrived", "trigger", "an event with no module yet", "an invoice arrives");

// APQC PCF 8.0, element 10279, name: "Order materials and services"
// APQC PCF 8.0, element 10279, definition: "Creating and approving requisitions and distributing purchase orders accordingly. Hasten the procurement process to satisfy internal needs. Suggested KPI"
// Ours, printed from the slots below, name: "Place and follow each order for materials and services"
// Ours, printed from the slots below, definition: "Place and follow each order for materials and services, so that what was ordered of materials and services arrives, complete and on time, and is paid for once. Who orders, and from whom, is stated by the purchase order record. What is ordered, and how much, is stated by the purchase order record. What it costs is stated by the purchase order record. Where and by when it arrives is stated by the purchase order record. Its progress is stated by the purchase order record. What happens when it is late, wrong or sent back is stated by the supplier contract record and the purchase order record. It starts when a requisition is raised, a supplier confirms a date, a supplier misses a date, a receipt arrives or an invoice arrives. It reads the procurement plan, supplier, supplier contract, budget, inventory item, shipment and invoice records. It is held to the function switch, sourcing policy and its controls and decision rights records. The supply chain agent performs it. It writes the request for quotation, requisition and purchase order records. It raises a request to send purchase order and a request to pay."
export const e4_2_4: Element = {
  id: "4.2.4", level: 3, parent: E4_2,
  pcf_id: 10279,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.55), content: proposed("place and follow", TEMPLATE_DRAFT) },
  object: proposed(objectOf(OrderTemplate, { of: PurchaseOrder, words: "materials and services" }, {
    parties: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    items: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    price: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    delivery: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    state: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    short: proposed([{ record: SupplierContract }, { record: PurchaseOrder }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: RequestForQuotation, type: "stored", place: "inside" },
    { record: Requisition, type: "stored", place: "inside" },
    { record: PurchaseOrder, type: "stored", place: "inside" },
    { record: SendPurchaseOrderRequest, type: "stored", place: "inside" },
    { record: PayRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: SupplierContract, place: "inside" },
    { record: Budget, place: "inside" },
    { record: InventoryItem, place: "inside" },
    { record: Shipment, place: "inside" },
    { record: Invoice, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: SourcingPolicyAndItsControlsControl, source: E4 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: RequisitionRaised },
    { kind: "event", ref: SupplierConfirmedDate },
    { kind: "event", ref: SupplierMissedDate },
    { kind: "event", ref: ReceiptArrived },
    { kind: "event", ref: InvoiceArrived },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E4_4_2,"kind":"input"},{"to":E9_6_1,"kind":"input"},{"to":E9_3_2,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E9_1_3,"kind":"input"},{"to":E9_1_4,"kind":"input"},{"to":E9_1_5,"kind":"input"},{"to":E9_11_7,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E9_7_2,"kind":"input"},{"to":E4_4_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
