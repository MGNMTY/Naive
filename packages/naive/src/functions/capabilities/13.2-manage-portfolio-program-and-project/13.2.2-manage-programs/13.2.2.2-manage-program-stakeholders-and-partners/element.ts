import { E13_2_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RelationshipTemplate, StakeholderTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Partner } from "../../../../../records/types/partner.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { ProjectStakeholderRegister } from "../../../../../records/types/project-stakeholder-register.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 16407, name: "Manage program stakeholders and partners"
// APQC PCF 8.0, element 16407, definition: "Managing relationships with stakeholders and partners of the business programs."
// Ours, printed from the slots below, name: "Manage each stakeholder of a program"
// Ours, printed from the slots below, definition: "Manage each stakeholder of a program, so that those who can affect a program, or are affected by it, are known and answered in time. The person or organization is stated by the project stakeholder register record. The role it holds is stated by the project stakeholder register record. What it stands to gain or lose is stated by the project stakeholder register record. How much it can do is stated by the project stakeholder register record. How far it agrees today is the project stakeholder register record. What the business owes it is stated by the project stakeholder register record. Its other object is the relationship with each partner in a program, so that each partner in a program and the business both keep getting what they stay for. The other side is stated by the relationship record and the partner record. What the business gets from it is stated by the partner record. What the business owes them is stated by the partner record. Who speaks to them, and how often, is stated by the project stakeholder register record. What has passed between them is stated by the relationship record. How it stands now is seen from the project stakeholder register record. It starts when the project record is written. It reads the project, people and relationship records. It is held to the portfolio governance record. The capabilities agent performs it. It writes the project stakeholder register record."
export const e13_2_2_2: Element = {
  id: "13.2.2.2", level: 4, parent: E13_2_2,
  pcf_id: 16407,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StakeholderTemplate, { of: ProjectStakeholderRegister, words: "a program" }, {
    party: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
    role_held: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
    interest: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
    influence: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
    position: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
    owed: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(RelationshipTemplate, { of: Relationship, words: "each partner in a program" }, {
      party: proposed([{ record: Relationship }, { record: Partner }], TEMPLATE_DRAFT),
      gives: proposed({ record: Partner }, TEMPLATE_DRAFT),
      owed: proposed({ record: Partner }, TEMPLATE_DRAFT),
      contact: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
      history: proposed({ record: Relationship }, TEMPLATE_DRAFT),
      health: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProjectStakeholderRegister, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: People, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
