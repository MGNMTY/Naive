import { E13_4_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { StakeholderTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent } from "../../../../shared/owed.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { ProjectStakeholderRegister } from "../../../../../records/types/project-stakeholder-register.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";

// APQC PCF 8.0, element 11140, name: "Determine stakeholders"
// APQC PCF 8.0, element 11140, definition: "Identifying and communicating with shareholders affected by the change. Consider internal and external stakeholders that will be affected by the change. Determine the amount of influence the change will have on them. Ensure the involvement of these stakeholders in the change process by effectively communicating with them."
// Ours, printed from the slots below, name: "Name each stakeholder of a change"
// Ours, printed from the slots below, definition: "Name each stakeholder of a change, so that those who can affect a change, or are affected by it, are known and answered in time. The person or organization is stated by the project stakeholder register record. The role it holds is stated by the project stakeholder register record. What it stands to gain or lose is stated by the project stakeholder register record. How much it can do is stated by the project stakeholder register record. How far it agrees today is the project stakeholder register record. What the business owes it is stated by the project stakeholder register record. It starts when a request for change arrives, a process is redesigned or a project of kind process change is opened. It reads the project, process and people records. It is held to the decision rights record. The capabilities agent performs it. It writes the project stakeholder register record."
export const e13_4_1_1: Element = {
  id: "13.4.1.1", level: 4, parent: E13_4_1,
  pcf_id: 11140,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.53), content: proposed("name", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StakeholderTemplate, { of: ProjectStakeholderRegister, words: "a change" }, {
    party: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
    role_held: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
    interest: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
    influence: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
    position: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
    owed: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProjectStakeholderRegister, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Process, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
