import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { OrderTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { PayRequest, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_2_4 } from "../../../handles.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { PurchaseOrder } from "../../../../../records/types/purchase-order.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";

// APQC PCF 8.0, element 10297, name: "Reconcile purchase orders"
// APQC PCF 8.0, element 10297, definition: "Verify that purchase orders are filled as expected: verify that items and quantities are delivered as expected, based on purchase order details and goods receipts."
// Ours, printed from the slots below, name: "Match and close each order for supplies the supplier has sent and billed"
// Ours, printed from the slots below, definition: "Match and close each order for supplies the supplier has sent and billed, so that what was ordered of supplies the supplier has sent and billed arrives, complete and on time, and is paid for once. Who orders, and from whom, is stated by the purchase order record. What is ordered, and how much, is stated by the purchase order record and the shipment record. What it costs is stated by the purchase order record and the invoice record. Where and by when it arrives is stated by the shipment record. Its progress is stated by the purchase order record. What happens when it is late, wrong or sent back is stated by the purchase order record. It starts when a requisition is raised, a supplier confirms a date, a supplier misses a date, a receipt arrives or an invoice arrives. It reads the purchase order, shipment and invoice records. It is held to the function switch, sourcing policy and its controls and decision rights records. The supply chain agent performs it. It writes the purchase order record. It raises a request to pay."
export const e4_2_4_6: Element = {
  id: "4.2.4.6", level: 4, parent: E4_2_4,
  pcf_id: 10297,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("match and close", TEMPLATE_DRAFT) },
  object: proposed(objectOf(OrderTemplate, { of: Invoice, words: "supplies the supplier has sent and billed" }, {
    parties: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    items: proposed([{ record: PurchaseOrder }, { record: Shipment }], TEMPLATE_DRAFT),
    price: proposed([{ record: PurchaseOrder }, { record: Invoice }], TEMPLATE_DRAFT),
    delivery: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    state: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    short: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PurchaseOrder, type: "stored", place: "inside" },
    { record: PayRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PurchaseOrder, place: "inside" },
    { record: Shipment, place: "inside" },
    { record: Invoice, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
