import { E6_3_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { OrderTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerServiceAgent, ServiceScheduleDocument } from "../../../../shared/owed.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";

// APQC PCF 8.0, element 10322, name: "Provide service to specific customers"
// APQC PCF 8.0, element 10322, definition: "Dispatching resources for managing and fulfilling daily service requirements. Manage the progress of order fulfillment. Complete order blocks."
// Ours, printed from the slots below, name: "Carry out each order for service that a customer has agreed to"
// Ours, printed from the slots below, definition: "Carry out each order for service that a customer has agreed to, so that what was ordered of service that a customer has agreed to arrives, complete and on time, and is paid for once. Who orders, and from whom, is stated by the support case record. What is ordered, and how much, is stated by the support case record. What it costs is stated by the service offer record. Where and by when it arrives is stated by the service schedule record. Its progress is stated by the support case record. What happens when it is late, wrong or sent back is stated by the support policy record. It starts when the service schedule record is written. It reads the support case, service schedule, product and service engagement records. It is held to the support policy and decision rights records. The customer service agent performs it. It writes the support case record."
export const e6_3_4_3: Element = {
  id: "6.3.4.3", level: 4, parent: E6_3_4,
  pcf_id: 10322,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(OrderTemplate, { of: SupportCase, words: "service that a customer has agreed to" }, {
    parties: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    items: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    price: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    delivery: proposed({ record: ServiceScheduleDocument }, TEMPLATE_DRAFT),
    state: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    short: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportCase, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: ServiceScheduleDocument, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
