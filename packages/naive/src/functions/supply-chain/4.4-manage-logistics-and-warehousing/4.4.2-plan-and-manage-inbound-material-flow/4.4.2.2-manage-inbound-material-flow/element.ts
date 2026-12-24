import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { OrderTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomsDeclarationRequest, SupplierContract, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_4_2 } from "../../../handles.ts";
import { PurchaseOrder } from "../../../../../records/types/purchase-order.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 10350, name: "Manage inbound material flow"
// APQC PCF 8.0, element 10350, definition: "Managing all the internal activities related to the flow/transfer of materials. Manage materials being delivered to distribution center or warehouse. Gauge the time taken for delivery and if the delivery process is on time."
// Ours, printed from the slots below, name: "Follow each order for material on its way from a supplier"
// Ours, printed from the slots below, definition: "Follow each order for material on its way from a supplier, so that what was ordered of material on its way from a supplier arrives, complete and on time, and is paid for once. Who orders, and from whom, is stated by the purchase order record. What is ordered, and how much, is stated by the purchase order record. What it costs is stated by the purchase order record. Where and by when it arrives is stated by the shipment record. Its progress is stated by the shipment record. What happens when it is late, wrong or sent back is stated by the supplier contract record. It starts when a purchase order is confirmed or a return is authorised. It reads the shipment, purchase order, supplier and supplier contract records. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record. It raises a customs declaration request."
export const e4_4_2_2: Element = {
  id: "4.4.2.2", level: 4, parent: E4_4_2,
  pcf_id: 10350,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("follow", TEMPLATE_DRAFT) },
  object: proposed(objectOf(OrderTemplate, { of: PurchaseOrder, words: "material on its way from a supplier" }, {
    parties: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    items: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    price: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    delivery: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    state: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    short: proposed({ record: SupplierContract }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Shipment, type: "stored", place: "inside" },
    { record: CustomsDeclarationRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Shipment, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: SupplierContract, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
