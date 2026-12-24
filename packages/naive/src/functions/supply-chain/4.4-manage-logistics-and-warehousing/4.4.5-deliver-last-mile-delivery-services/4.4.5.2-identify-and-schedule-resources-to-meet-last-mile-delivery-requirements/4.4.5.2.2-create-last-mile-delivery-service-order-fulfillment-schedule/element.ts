import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ScheduleTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { SupplyChainAgent } from "../../../../../shared/owed.ts";
import { E4_4_5_2 } from "../../../../handles.ts";
import { Permission } from "../../../../../../records/types/permission.record.ts";
import { Shipment } from "../../../../../../records/types/shipment.record.ts";

// APQC PCF 8.0, element 21624, name: "Create last mile delivery service order fulfillment schedule"
// APQC PCF 8.0, element 21624, definition: "Designing a detailed summary of customer service order requirements, along with information concerning the timing and duration for these services. Categorize the customer needs. Monitor the services delivered."
// Ours, printed from the slots below, name: "Set the schedule for each door delivery in the days ahead"
// Ours, printed from the slots below, definition: "Set the schedule for each door delivery in the days ahead, so that everyone and everything each door delivery in the days ahead needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the shipment record. When each item starts and ends is stated by the shipment record. Who and what each item needs is stated by the shipment record. What must come before what is stated by nothing, because no record says which delivery must come before another. What gives way when two collide is stated by nothing, because no record says which delivery waits when two need the same driver. An item is moved only by the permission record. It starts when an outbound shipment needs last mile delivery. It reads the shipment record. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record."
export const e4_4_5_2_2: Element = {
  id: "4.4.5.2.2", level: 5, parent: E4_4_5_2,
  pcf_id: 21624,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: Shipment, words: "each door delivery in the days ahead" }, {
    items: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    times: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    uses: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    order: proposed({ none: "no record says which delivery must come before another" }, TEMPLATE_DRAFT),
    clash: proposed({ none: "no record says which delivery waits when two need the same driver" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Shipment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Shipment, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
