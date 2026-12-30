import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_3_1, E5_4_1 } from "../../../handles.ts";
import { ServiceDeliveryAgent, SystemPartRequest } from "../../../../shared/owed.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";
import { ServiceSystem } from "../../../../../records/types/service-system.record.ts";

// APQC PCF 8.0, element 20064, name: "Confirm environmental readiness"
// APQC PCF 8.0, element 20064, definition: "Confirming that the organization has the recourses necessary to meet the expectations for the solution for service delivery."
// Ours, printed from the slots below, name: "Make the assessment of the system a customer's service will run on"
// Ours, printed from the slots below, definition: "Make the assessment of the system a customer's service will run on, so that whether the system a customer's service will run on is good enough is known from evidence, and something is done about it. What is looked at is stated by the service system record. It is held against the service offer record and the service engagement record. The evidence is stated by the service system record. What was found is stated by the service engagement record. Who judges is stated by nothing, because no record names who judges that the system is ready for a customer. What is done about it is stated by a system part request that process 5.3.1 raises. It starts when a customer agreement is signed or a sales order for a service offer is recorded. It reads the service engagement and service system records. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement record."
export const e5_4_1_5: Element = {
  id: "5.4.1.5", level: 4, parent: E5_4_1,
  pcf_id: 20064,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.68), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ServiceSystem, words: "the system a customer's service will run on" }, {
    of: proposed({ record: ServiceSystem }, TEMPLATE_DRAFT),
    against: proposed([{ record: ServiceOffer }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    evidence: proposed({ record: ServiceSystem }, TEMPLATE_DRAFT),
    found: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    by: proposed({ none: "no record names who judges that the system is ready for a customer" }, TEMPLATE_DRAFT),
    next: proposed({ request: SystemPartRequest, raised_by: E5_3_1 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceEngagement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceEngagement, place: "inside" },
    { record: ServiceSystem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
