import { E6_3_4_3 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ScheduleTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CustomerServiceAgent, ServiceScheduleDocument } from "../../../../../shared/owed.ts";
import { SupportCase } from "../../../../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 10330, name: "Organize daily service order fulfillment schedule"
// APQC PCF 8.0, element 10330, definition: "Laying out a daily plan of specific service orders that need to be fulfilled. Document and systematically order these activities to ensure high effectiveness and efficiency."
// Ours, printed from the slots below, name: "Set the schedule for the service orders of one day"
// Ours, printed from the slots below, definition: "Set the schedule for the service orders of one day, so that everyone and everything the service orders of one day needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the service schedule record and the support case record. When each item starts and ends is stated by the service schedule record. Who and what each item needs is stated by the service schedule record. What must come before what is stated by the service schedule record. What gives way when two collide is stated by the support case record. An item is moved by nothing, because no record says who may move an order within the day. It starts when the service schedule record is written. It reads the support case and service schedule records. It is held to the support policy and decision rights records. The customer service agent performs it. It writes the support case record."
export const e6_3_4_3_1: Element = {
  id: "6.3.4.3.1", level: 5, parent: E6_3_4_3,
  pcf_id: 10330,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: ServiceScheduleDocument, words: "the service orders of one day" }, {
    items: proposed([{ record: ServiceScheduleDocument }, { record: SupportCase }], TEMPLATE_DRAFT),
    times: proposed({ record: ServiceScheduleDocument }, TEMPLATE_DRAFT),
    uses: proposed({ record: ServiceScheduleDocument }, TEMPLATE_DRAFT),
    order: proposed({ record: ServiceScheduleDocument }, TEMPLATE_DRAFT),
    clash: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    changed_by: proposed({ none: "no record says who may move an order within the day" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportCase, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: ServiceScheduleDocument, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
