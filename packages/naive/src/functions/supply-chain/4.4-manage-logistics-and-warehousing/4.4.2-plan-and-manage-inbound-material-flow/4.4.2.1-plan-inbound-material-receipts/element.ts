import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ScheduleTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_4_2 } from "../../../handles.ts";
import { PurchaseOrder } from "../../../../../records/types/purchase-order.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 10349, name: "Plan inbound material receipts"
// APQC PCF 8.0, element 10349, definition: "Managing the receipts of inbound materials. Create a plan accounting for the materials procured from the source of supply and the materials delivered to the distribution center or the warehouse."
// Ours, printed from the slots below, name: "Set the schedule for each delivery expected from a supplier"
// Ours, printed from the slots below, definition: "Set the schedule for each delivery expected from a supplier, so that everyone and everything each delivery expected from a supplier needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the purchase order record and the shipment record. When each item starts and ends is stated by the shipment record. Who and what each item needs is stated by the shipment record. What must come before what is stated by nothing, because no record says which delivery must arrive before another. What gives way when two collide is stated by nothing, because no record says which delivery waits when two arrive at once. An item is moved only by the purchase order record. It starts when a purchase order is confirmed or a return is authorised. It reads the purchase order and supplier records. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record."
export const e4_4_2_1: Element = {
  id: "4.4.2.1", level: 4, parent: E4_4_2,
  pcf_id: 10349,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.63), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: Shipment, words: "each delivery expected from a supplier" }, {
    items: proposed([{ record: PurchaseOrder }, { record: Shipment }], TEMPLATE_DRAFT),
    times: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    uses: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    order: proposed({ none: "no record says which delivery must arrive before another" }, TEMPLATE_DRAFT),
    clash: proposed({ none: "no record says which delivery waits when two arrive at once" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Shipment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PurchaseOrder, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
