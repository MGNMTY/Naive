import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_1_2, E5_1_2_3 } from "../../../handles.ts";
import { CoverCapacityGapDecision, ResourceAvailability, ResourceAvailabilityComputation, ServiceDeliveryAgent } from "../../../../shared/owed.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 20035, name: "Evaluate resource availability"
// APQC PCF 8.0, element 20035, definition: "Understanding the needs of the customer and providing the necessary resources to meet those requirements."
// Ours, printed from the slots below, name: "Make the assessment of the pool of people and suppliers for the services offered"
// Ours, printed from the slots below, definition: "Make the assessment of the pool of people and suppliers for the services offered, so that whether the pool of people and suppliers for the services offered is good enough is known from evidence, and something is done about it. What is looked at is stated by the people record, the team plan record and the supplier record. It is held against the service offer record. The evidence is stated by the people record, the team plan record and the supplier record. What was found is stated by resource availability, which activity 5.1.2.3 computes. Who judges is stated by nothing, because code works the figure out and no record names a person who judges it. What is done about it is stated by the cover capacity gap decision. It starts when the direction of service delivery is decided, a product line that sells a service is added or the cause of a delivery shortfall is recorded. It reads the service offer, people, team plan and supplier records. It is held to the function switch, decision rights, values and mission records. The service delivery agent performs it. It computes resource availability."
export const e5_1_2_3: Element = {
  id: "5.1.2.3", level: 4, parent: E5_1_2,
  pcf_id: 20035,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.51), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: People, words: "the pool of people and suppliers for the services offered" }, {
    of: proposed([{ record: People }, { record: TeamPlan }, { record: Supplier }], TEMPLATE_DRAFT),
    against: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: People }, { record: TeamPlan }, { record: Supplier }], TEMPLATE_DRAFT),
    found: proposed({ computed: ResourceAvailabilityComputation, from: E5_1_2_3 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code works the figure out and no record names a person who judges it" }, TEMPLATE_DRAFT),
    next: proposed({ decision: CoverCapacityGapDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ResourceAvailability, type: "computed", place: "inside", by: ResourceAvailabilityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceOffer, place: "inside" },
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet those requirements", DEFINITION_CUE, 0.93, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
