// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_2, E7_2_3, E7_2_4, E7_2_5, E7_2_5_3, E7_7_7, E7_7_8 } from "./handles.ts";
import { E13_8_5, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ClassificationTemplate, InformationTemplate } from "../../metamodel/head-nouns.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { Skill } from "../../../records/types/skill.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ConsentLimitsControl = owed("consent-limits", "control", "a rule the function views name, with no module yet", "consent rule");
const SelectionDecision = owed("selection", "decision", "a decision kind with no module yet", "selection");
const JobRequisition = owed("job-requisition", "record-type", "the function views name it; its schema is not built");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const HumanCapitalAgent = owed("human-capital-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CandidateEnteredPool = owed("candidate-entered-pool", "trigger", "an event with no module yet", "a candidate enters the pool");
const RetentionDatePassed = owed("retention-date-passed", "trigger", "a schedule with no module yet", "a retention date passes");

// APQC PCF 8.0, element 10444, name: "Manage applicant information"
// APQC PCF 8.0, element 10444, definition: "Creating and maintaining a system for managing the information of applicants. Create records for all candidates who apply. Maintain and track information through the use applicant-tracking systems."
// Ours, printed from the slots below, name: "Manage the information about candidates, from application to removal"
// Ours, printed from the slots below, definition: "Manage the information about candidates, from application to removal, so that anyone who may see it can rely on what is on record about candidates, from application to removal. What it says is stated by the relationship record. Where it comes from is stated by the relationship record. What it is used for is stated by the job requisition record. That it is right is shown by the relationship record. Who may see and change it is stated by the permission record. How long it is kept is stated by the obligation record. It starts when a candidate enters the pool or a retention date passes. It reads the relationship, obligation and connection records. It is held to the consent rule record. The human capital agent performs it. It writes the relationship record."
export const e7_2_5: Element = {
  id: "7.2.5", level: 3, parent: E7_2,
  pcf_id: 10444,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.42), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Relationship, words: "candidates, from application to removal" }, {
    holds: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    source: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    used_for: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    correct: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ record: Obligation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Relationship, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Connection, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: ConsentLimitsControl, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: CandidateEnteredPool },
    { kind: "schedule", ref: RetentionDatePassed },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E7_2_3,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E7_2_4,"kind":"input"},{"to":E7_7_8,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E7_7_7,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 10460, name: "Obtain candidate background information"
// APQC PCF 8.0, element 10460, definition: "Conducting a background investigation on the candidates with the objective of gathering and compiling criminal, commercial, medical, and financial information."
// Ours, printed from the slots below, name: "Obtain the information about a candidate's background"
// Ours, printed from the slots below, definition: "Obtain the information about a candidate's background, so that anyone who may see it can rely on what is on record about a candidate's background. What it says is stated by the relationship record. Where it comes from is stated by the relationship record. What it is used for is stated by the selection decision. That it is right is shown by the relationship record. Who may see and change it is stated by the permission record. How long it is kept is stated by the obligation record. It starts when a candidate enters the pool or a retention date passes. It reads the relationship and obligation records. It is held to the consent rule record. The human capital agent performs it. It writes the relationship record."
export const e7_2_5_1: Element = {
  id: "7.2.5.1", level: 4, parent: E7_2_5,
  pcf_id: 10460,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.69), content: proposed("obtain", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InformationTemplate, { of: Relationship, words: "a candidate's background" }, {
    holds: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    source: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    used_for: proposed({ decision: SelectionDecision }, TEMPLATE_DRAFT),
    correct: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ record: Obligation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Relationship, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: ConsentLimitsControl, source: E7_2_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10466, name: "Create applicant record"
// APQC PCF 8.0, element 10466, definition: "Creating and documenting the records of all applicants. Manage all individual applicants, including hires and non-hires. Maintain records to avoid any duplication and promote efficiency."
// Ours, printed from the slots below, name: "Create the information about a person who has just applied"
// Ours, printed from the slots below, definition: "Create the information about a person who has just applied, so that anyone who may see it can rely on what is on record about a person who has just applied. What it says is stated by the relationship record. Where it comes from is stated by the relationship record. What it is used for is stated by the job requisition record. That it is right is shown by the relationship record. Who may see and change it is stated by the permission record. How long it is kept is stated by the obligation record. It starts when a candidate enters the pool or a retention date passes. It reads the relationship record. It is held to the consent rule record. The human capital agent performs it. It writes the relationship record."
export const e7_2_5_2: Element = {
  id: "7.2.5.2", level: 4, parent: E7_2_5,
  pcf_id: 10466,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InformationTemplate, { of: Relationship, words: "a person who has just applied" }, {
    holds: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    source: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    used_for: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    correct: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ record: Obligation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Relationship, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Relationship, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: ConsentLimitsControl, source: E7_2_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10467, name: "Manage/track applicant data"
// APQC PCF 8.0, element 10467, definition: "Keeping track of all the information about the candidates who apply for jobs. Use applicant-tracking systems that can be accessed online as a central location and database for recruitment efforts."
// Ours, printed from the slots below, name: "Keep up to date the information about how far each applicant has got"
// Ours, printed from the slots below, definition: "Keep up to date the information about how far each applicant has got, so that anyone who may see it can rely on what is on record about how far each applicant has got. What it says is stated by the relationship record. Where it comes from is stated by the relationship record and the connection record. What it is used for is stated by the job requisition record. That it is right is shown by the relationship record. Who may see and change it is stated by the permission record. How long it is kept is stated by the obligation record. It starts when a candidate enters the pool or a retention date passes. It reads the relationship and connection records. It is held to the consent rule record. The human capital agent performs it. It writes the relationship record."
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
  outputs: proposed([{ record: Relationship, type: "stored", place: "inside" }], CONTRACT_CHOICE),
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

// APQC PCF 8.0, element 20124, name: "Complete position classification and level of experience"
// APQC PCF 8.0, element 20124, definition: "Identifying the requirements for the position to be filled. Determine the experience and skills necessary to perform the tasks outlined."
// Ours, printed from the slots below, name: "Complete the classification of applicants by position and experience"
// Ours, printed from the slots below, definition: "Complete the classification of applicants by position and experience, so that two people put the same applicants by position and experience in the same group. The groups are stated by the relationship record. Which group is part of which is stated by nothing, because the groups stand side by side and none is part of another. What puts a thing in a group is stated by the job requisition record and the skill record. Who relies on it is stated by the job requisition record. It is changed only by the decision rights record. It starts when a candidate enters the pool or a retention date passes. It reads the relationship record. It is held to the consent rule record. The human capital agent performs it. It writes the relationship record."
export const e7_2_5_3_1: Element = {
  id: "7.2.5.3.1", level: 5, parent: E7_2_5_3,
  pcf_id: 20124,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("complete", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ClassificationTemplate, { of: JobRequisition, words: "applicants by position and experience" }, {
    groups: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    order: proposed({ none: "the groups stand side by side and none is part of another" }, TEMPLATE_DRAFT),
    test: proposed([{ record: JobRequisition }, { record: Skill }], TEMPLATE_DRAFT),
    used_by: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Relationship, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Relationship, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10468, name: "Archive and retain records of non-hires"
// APQC PCF 8.0, element 10468, definition: "Retaining and storing the records of the candidates who were rejected and not hired to ensure future availability in case the need arises. Create a centralized repository of profiles. Label these records in order to readily identify them. Add remarks for any future consideration."
// Ours, printed from the slots below, name: "Keep the information about candidates the business did not hire"
// Ours, printed from the slots below, definition: "Keep the information about candidates the business did not hire, so that anyone who may see it can rely on what is on record about candidates the business did not hire. What it says is stated by the relationship record. Where it comes from is stated by the relationship record. What it is used for is stated by the job requisition record. That it is right is shown by the relationship record. Who may see and change it is stated by the permission record. How long it is kept is stated by the obligation record. It starts when a candidate enters the pool or a retention date passes. It reads the relationship and obligation records. It is held to the consent rule record. The human capital agent performs it. It writes the relationship record."
export const e7_2_5_4: Element = {
  id: "7.2.5.4", level: 4, parent: E7_2_5,
  pcf_id: 10468,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Relationship, words: "candidates the business did not hire" }, {
    holds: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    source: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    used_for: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    correct: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ record: Obligation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Relationship, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: ConsentLimitsControl, source: E7_2_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure future availability in case the need arises", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
