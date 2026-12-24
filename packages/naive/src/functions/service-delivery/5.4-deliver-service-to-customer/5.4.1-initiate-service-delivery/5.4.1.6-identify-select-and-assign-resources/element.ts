import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ResourceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_4_1 } from "../../../handles.ts";
import { CoverCapacityGapDecision, ServiceDeliveryAgent } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 20065, name: "Identify, select, and assign resources"
// APQC PCF 8.0, element 20065, definition: "Identifying, selecting, and assigning resources required to deliver service to the customer. Ensure that all objectives are established and met, and the all rules of engagement have been identified and communicated."
// Ours, printed from the slots below, name: "Assign the resources for each customer's service"
// Ours, printed from the slots below, definition: "Assign the resources for each customer's service, so that the work of each customer's service is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by the service engagement record and the service offer record. What is there is stated by the people record and the relationship record. When it is needed is stated by the service engagement record. Where it comes from is stated by the people record and the supplier record. What it costs is stated by the service engagement record. What happens when there is not enough is stated by the cover capacity gap decision. It starts when a customer agreement is signed or a sales order for a service offer is recorded. It reads the service engagement, service offer, people and relationship records. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement record."
export const e5_4_1_6: Element = {
  id: "5.4.1.6", level: 4, parent: E5_4_1,
  pcf_id: 20065,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("assign", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ResourceTemplate, { of: ServiceEngagement, words: "each customer's service" }, {
    what: proposed([{ record: ServiceEngagement }, { record: ServiceOffer }], TEMPLATE_DRAFT),
    have: proposed([{ record: People }, { record: Relationship }], TEMPLATE_DRAFT),
    when: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    from: proposed([{ record: People }, { record: Supplier }], TEMPLATE_DRAFT),
    cost: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    short: proposed({ decision: CoverCapacityGapDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceEngagement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceEngagement, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: People, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to deliver service to the customer", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
