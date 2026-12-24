import { E13_2_3_4 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { RelationshipTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CapabilitiesAgent } from "../../../../../shared/owed.ts";
import { People } from "../../../../../../records/types/people.record.ts";
import { ProjectStakeholderRegister } from "../../../../../../records/types/project-stakeholder-register.record.ts";
import { Project } from "../../../../../../records/types/project.record.ts";

// APQC PCF 8.0, element 11132, name: "Promote and sustain activity and involvement"
// APQC PCF 8.0, element 11132, definition: "Encouraging and sustaining the activities and involvement while executing projects. Promote the execution activities of the projects. Encourage employee involvement in project implementation."
// Ours, printed from the slots below, name: "Keep up the relationship with the people working on a project"
// Ours, printed from the slots below, definition: "Keep up the relationship with the people working on a project, so that the people working on a project and the business both keep getting what they stay for. The other side is stated by the people record and the project stakeholder register record. What the business gets from it is stated by the project record. What the business owes them is stated by the project stakeholder register record. Who speaks to them, and how often, is stated by the project stakeholder register record. What has passed between them is stated by nothing, because no record keeps what has passed between a project and its people. How it stands now is seen from the project stakeholder register record. It starts when a request to start a project arrives, a project milestone falls due or a project's end date arrives. It reads the project and people records. It is held to the portfolio governance and decision rights records. The capabilities agent performs it. It writes the project record."
export const e13_2_3_4_4: Element = {
  id: "13.2.3.4.4", level: 5, parent: E13_2_3_4,
  pcf_id: 11132,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RelationshipTemplate, { of: ProjectStakeholderRegister, words: "the people working on a project" }, {
    party: proposed([{ record: People }, { record: ProjectStakeholderRegister }], TEMPLATE_DRAFT),
    gives: proposed({ record: Project }, TEMPLATE_DRAFT),
    owed: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
    contact: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
    history: proposed({ none: "no record keeps what has passed between a project and its people" }, TEMPLATE_DRAFT),
    health: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Project, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
