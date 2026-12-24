import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { OrderTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { SupplierContract, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_2_4 } from "../../../handles.ts";
import { PurchaseOrder } from "../../../../../records/types/purchase-order.record.ts";
import { Requisition } from "../../../../../records/types/requisition.record.ts";

// APQC PCF 8.0, element 10296, name: "Expedite orders and satisfy inquiries"
// APQC PCF 8.0, element 10296, definition: "Accelerating the purchase orders in order to fulfill the internal needs (for raw materials) depicted through inquiries."
// Ours, printed from the slots below, name: "Speed up each order for supplies needed sooner than promised"
// Ours, printed from the slots below, definition: "Speed up each order for supplies needed sooner than promised, so that what was ordered of supplies needed sooner than promised arrives, complete and on time, and is paid for once. Who orders, and from whom, is stated by the purchase order record. What is ordered, and how much, is stated by the purchase order record and the requisition record. What it costs is stated by the purchase order record. Where and by when it arrives is stated by the purchase order record. Its progress is stated by the purchase order record. What happens when it is late, wrong or sent back is stated by the supplier contract record and the purchase order record. It starts when the requisition record is written. It reads the purchase order and requisition records. It is held to the function switch, sourcing policy and its controls and decision rights records. The supply chain agent performs it. It writes the purchase order record."
export const e4_2_4_5: Element = {
  id: "4.2.4.5", level: 4, parent: E4_2_4,
  pcf_id: 10296,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.67), content: proposed("speed up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(OrderTemplate, { of: PurchaseOrder, words: "supplies needed sooner than promised" }, {
    parties: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    items: proposed([{ record: PurchaseOrder }, { record: Requisition }], TEMPLATE_DRAFT),
    price: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    delivery: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    state: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    short: proposed([{ record: SupplierContract }, { record: PurchaseOrder }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PurchaseOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PurchaseOrder, place: "inside" },
    { record: Requisition, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("fulfill the internal needs ( for raw materials ) depicted through inquiries", DEFINITION_CUE, 0.97),
  arrows: derived(readersOfWhatItWrites),
};
