import { E13_4_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CapabilityTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ChangePlan } from "../../../../shared/owed.ts";
import { OrganizationalChange } from "../../../../../records/types/organizational-change.record.ts";
import { ProjectStakeholderRegister } from "../../../../../records/types/project-stakeholder-register.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 11150, name: "Determine change enablers"
// APQC PCF 8.0, element 11150, definition: "Identifying the person(s) or thing(s)responsible for making the change possible. Consider factors such as interdependence of efforts, reward to the integrators, sharing of power and responsibility, and employee understanding of why change is essential."
// Ours, printed from the slots below, name: "Find the capability for making a change happen"
// Ours, printed from the slots below, definition: "Find the capability for making a change happen, so that the business can do what making a change happen asks of it when it is needed. What it lets the business do is stated by the change plan record. How well it can do it today is stated by the change plan record. How well it needs to is stated by the change plan record. It rests on the change plan record and the project stakeholder register record. What the shortfall costs is stated by nothing, because no record says what it costs when nothing helps a change along. Who answers for it is stated by the change plan record. It starts when a request for change arrives, a process is redesigned or a project of kind process change is opened. It reads the organizational change, change plan and project stakeholder register records. It is held to the decision rights record. The capabilities agent performs it. It writes the organizational change, project stakeholder register, project and request records."
export const e13_4_1_14: Element = {
  id: "13.4.1.14", level: 4, parent: E13_4_1,
  pcf_id: 11150,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.52), content: proposed("find", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CapabilityTemplate, { of: ChangePlan, words: "making a change happen" }, {
    does: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    level: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    needed: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    rests_on: proposed([{ record: ChangePlan }, { record: ProjectStakeholderRegister }], TEMPLATE_DRAFT),
    shortfall: proposed({ none: "no record says what it costs when nothing helps a change along" }, TEMPLATE_DRAFT),
    owner: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: OrganizationalChange, type: "stored", place: "inside" },
    { record: ProjectStakeholderRegister, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: OrganizationalChange, place: "inside" },
    { record: ChangePlan, place: "inside" },
    { record: ProjectStakeholderRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
