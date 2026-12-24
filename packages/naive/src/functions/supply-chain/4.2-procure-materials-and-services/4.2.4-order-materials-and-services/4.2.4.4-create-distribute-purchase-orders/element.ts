import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { OrderTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, SendPurchaseOrderRequest, SourcingPolicyAndItsControlsControl, SupplierContract } from "../../../../shared/owed.ts";
import { E4_2_4 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { PurchaseOrder } from "../../../../../records/types/purchase-order.record.ts";
import { Requisition } from "../../../../../records/types/requisition.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 10295, name: "Create/Distribute purchase orders"
// APQC PCF 8.0, element 10295, definition: "Creating and placing the orders for purchasing materials and services from suppliers. Analyze vendor quotes. Choose the most cost-effective vendors. Create vendor-specific orders. Distribute them in order to initiate the purchasing process."
// Ours, printed from the slots below, name: "Create and send each order for an approved purchase"
// Ours, printed from the slots below, definition: "Create and send each order for an approved purchase, so that what was ordered of an approved purchase arrives, complete and on time, and is paid for once. Who orders, and from whom, is stated by the purchase order record. What is ordered, and how much, is stated by the purchase order record. What it costs is stated by the purchase order record. Where and by when it arrives is stated by the purchase order record. Its progress is stated by the purchase order record. What happens when it is late, wrong or sent back is stated by the supplier contract record and the purchase order record. It starts when the requisition record is written. It reads the requisition, supplier and supplier contract records. It is held to the sourcing policy and its controls and decision rights records. The founder performs it. It writes the purchase order record. It raises a request to send purchase order."
export const e4_2_4_4: Element = {
  id: "4.2.4.4", level: 4, parent: E4_2_4,
  pcf_id: 10295,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("create and send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(OrderTemplate, { of: Requisition, words: "an approved purchase" }, {
    parties: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    items: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    price: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    delivery: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    state: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    short: proposed([{ record: SupplierContract }, { record: PurchaseOrder }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PurchaseOrder, type: "stored", place: "inside" },
    { record: SendPurchaseOrderRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requisition, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: SupplierContract, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: SourcingPolicyAndItsControlsControl, source: E4_2_4 },
    { ref: DecisionRights, source: E4_2_4 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("initiate the purchasing process", DEFINITION_CUE, 0.91, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
