import { E13_10_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ReplyDocument, SustainabilityStatementDocument } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../../records/types/project-stakeholder-register.record.ts";
import { ProjectStep } from "../../../../../records/types/project-step.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 21600, name: "Provide sustainability support"
// APQC PCF 8.0, element 21600, definition: "Providing support for sustainability activities. Augment functional units and support teams with coaching, mentoring, and SME capacity to perform sustainability projects and activities."
// Ours, printed from the slots below, name: "Answer each request for an answer about sustainability"
// Ours, printed from the slots below, definition: "Answer each request for an answer about sustainability, so that whoever asks for an answer about sustainability gets a fair answer in time. Who asks is stated by the relationship record. What is asked is stated by the relationship record. What entitles them to it is stated by nothing, because nothing written says who has a right to an answer. Who may answer it is stated by the project record. By when it is answered is stated by nothing, because no time is set for an answer. The answer, and why, is stated by the sustainability statement record and the reply record. It starts when a period ends or a stakeholder asks about sustainability. It reads the relationship and sustainability statement records. It is held to the publication policy record. The capabilities agent performs it. It writes the project, project step and project stakeholder register records."
export const e13_10_2_2: Element = {
  id: "13.10.2.2", level: 4, parent: E13_10_2,
  pcf_id: 21600,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.62), content: proposed("answer", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: Relationship, words: "an answer about sustainability" }, {
    asker: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    asked: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    entitled: proposed({ none: "nothing written says who has a right to an answer" }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: Project }, TEMPLATE_DRAFT),
    due: proposed({ none: "no time is set for an answer" }, TEMPLATE_DRAFT),
    answer: proposed([{ record: SustainabilityStatementDocument }, { record: ReplyDocument }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: Project, type: "stored", place: "inside" },
    { record: ProjectStep, type: "stored", place: "inside" },
    { record: ProjectStakeholderRegister, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: SustainabilityStatementDocument, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E13_10_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
