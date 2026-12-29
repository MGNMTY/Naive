import { E7_2_5 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ConsentLimitsControl, HumanCapitalAgent } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { JobRequisition } from "../../../../../records/types/job-requisition.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10467, name: "Manage/track applicant data"
// APQC PCF 8.0, element 10467, definition: "Keeping track of all the information about the candidates who apply for jobs. Use applicant-tracking systems that can be accessed online as a central location and database for recruitment efforts."
// Ours, printed from the slots below, name: "Keep up to date the information about how far each applicant has got"
// Ours, printed from the slots below, definition: "Keep up to date the information about how far each applicant has got, so that anyone who may see it can rely on what is on record about how far each applicant has got. What it says is stated by the relationship record. Where it comes from is stated by the relationship record and the connection record. What it is used for is stated by the job requisition record. That it is right is shown by the relationship record. Who may see and change it is stated by the permission record. How long it is kept is stated by the obligation record. It starts when a candidate enters the pool or a retention date passes. It reads the relationship and connection records. It is held to the consent rule record. The human capital agent performs it. It writes the relationship and job requisition records."
export const e7_2_5_3: Element = {
  id: "7.2.5.3", level: 4, parent: E7_2_5,
  pcf_id: 10467,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.69), content: proposed("keep up to date", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Relationship, words: "how far each applicant has got" }, {
    holds: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    source: proposed([{ record: Relationship }, { record: Connection }], TEMPLATE_DRAFT),
    used_for: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    correct: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ record: Obligation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Relationship, type: "stored", place: "inside" },
    { record: JobRequisition, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: ConsentLimitsControl, source: E7_2_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
