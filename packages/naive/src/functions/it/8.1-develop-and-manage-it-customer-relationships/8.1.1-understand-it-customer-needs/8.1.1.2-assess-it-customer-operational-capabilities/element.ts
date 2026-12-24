import { E8_1_1, E8_1_1_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CapabilityTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItCustomerCapability, ItCustomerCapabilityComputation } from "../../../../shared/owed.ts";
import { Incident } from "../../../../../records/types/incident.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { ServiceRequest } from "../../../../../records/types/service-request.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 20611, name: "Assess IT customer operational capabilities"
// APQC PCF 8.0, element 20611, definition: "Evaluate the ability of the group of staff dependent on information technology, to align resources and critical processes according to organizational vision being able to deliver effectively and efficiently."
// Ours, printed from the slots below, name: "Assess the capability for using IT in each group's work"
// Ours, printed from the slots below, definition: "Assess the capability for using IT in each group's work, so that the business can do what using IT in each group's work asks of it when it is needed. What it lets the business do is stated by the service record. How well it can do it today is stated by it customer capability, which activity 8.1.1.2 computes. How well it needs to is stated by the team plan record. It rests on the people record, the service record and the permission record. What the shortfall costs is stated by the incident record. Who answers for it is stated by the service record. It starts when the service record is written. It reads the service, permission and service request records. It is held to the venture phase record. The IT agent performs it. It computes it customer capability."
export const e8_1_1_2: Element = {
  id: "8.1.1.2", level: 4, parent: E8_1_1,
  pcf_id: 20611,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.59), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CapabilityTemplate, { of: Service, words: "using IT in each group's work" }, {
    does: proposed({ record: Service }, TEMPLATE_DRAFT),
    level: proposed({ computed: ItCustomerCapabilityComputation, from: E8_1_1_2 }, TEMPLATE_DRAFT),
    needed: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    rests_on: proposed([{ record: People }, { record: Service }, { record: Permission }], TEMPLATE_DRAFT),
    shortfall: proposed({ record: Incident }, TEMPLATE_DRAFT),
    owner: proposed({ record: Service }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItCustomerCapability, type: "computed", place: "inside", by: ItCustomerCapabilityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: Permission, place: "inside" },
    { record: ServiceRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
