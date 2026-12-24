import { E6_3_4_4 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { OrderTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CustomerServiceAgent, ServiceQuality, ServiceQualityComputation, ServiceScheduleDocument } from "../../../../../shared/owed.ts";
import { ServiceOffer } from "../../../../../../records/types/service-offer.record.ts";
import { SupportCase } from "../../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../../records/types/support-policy.record.ts";

// APQC PCF 8.0, element 10334, name: "Identify completed service orders for feedback"
// APQC PCF 8.0, element 10334, definition: "Determining the service orders that have been successfully delivered. Identify the service orders completed and delivered to the customer. Leverage communication systems to ensure coordination with the customers in order to avoid mishaps."
// Ours, printed from the slots below, name: "Identify each order for service that is finished and ready for the customer's opinion"
// Ours, printed from the slots below, definition: "Identify each order for service that is finished and ready for the customer's opinion, so that what was ordered of service that is finished and ready for the customer's opinion arrives, complete and on time, and is paid for once. Who orders, and from whom, is stated by the support case record. What is ordered, and how much, is stated by the support case record. What it costs is stated by the service offer record. Where and by when it arrives is stated by the service schedule record and the support case record. Its progress is stated by the support case record. What happens when it is late, wrong or sent back is stated by the support policy record. It starts when the support case record is written. It reads the support case record. It is held to the support policy and decision rights records. The customer service agent performs it. It computes service quality."
export const e6_3_4_4_1: Element = {
  id: "6.3.4.4.1", level: 5, parent: E6_3_4_4,
  pcf_id: 10334,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(OrderTemplate, { of: SupportCase, words: "service that is finished and ready for the customer's opinion" }, {
    parties: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    items: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    price: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    delivery: proposed([{ record: ServiceScheduleDocument }, { record: SupportCase }], TEMPLATE_DRAFT),
    state: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    short: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceQuality, type: "computed", place: "inside", by: ServiceQualityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: SupportCase, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
