// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_2, E7_2_3, E7_2_4, E7_2_5, E7_2_5_3, E7_7_7, E7_7_8 } from "./handles.ts";
import { E13_8_5, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { ConsentLimitsControl } from "../../metamodel/owed-controls.ts";
import { Relationship } from "../../metamodel/owed-records.ts";
import { HumanCapitalAgent } from "../../metamodel/owed-roles.ts";
import { CandidateEnteredPool, RetentionDatePassed } from "../../metamodel/owed-triggers.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";

// APQC PCF 8.0, element 10444, name: "Manage applicant information"
// APQC PCF 8.0, element 10444, definition: "Creating and maintaining a system for managing the information of applicants. Create records for all candidates who apply. Maintain and track information through the use applicant-tracking systems."
export const e7_2_5: Element = {
  id: "7.2.5", level: 3, parent: E7_2,
  pcf_id: 10444,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.42), content: proposed("informate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E7_2_3,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E7_2_4,"kind":"input"},{"to":E7_7_8,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E7_7_7,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 10460, name: "Obtain candidate background information"
// APQC PCF 8.0, element 10460, definition: "Conducting a background investigation on the candidates with the objective of gathering and compiling criminal, commercial, medical, and financial information."
export const e7_2_5_1: Element = {
  id: "7.2.5.1", level: 4, parent: E7_2_5,
  pcf_id: 10460,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.69), content: proposed("obtain", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Relationship, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: ConsentLimitsControl, source: E7_2_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10466, name: "Create applicant record"
// APQC PCF 8.0, element 10466, definition: "Creating and documenting the records of all applicants. Manage all individual applicants, including hires and non-hires. Maintain records to avoid any duplication and promote efficiency."
export const e7_2_5_2: Element = {
  id: "7.2.5.2", level: 4, parent: E7_2_5,
  pcf_id: 10466,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Relationship, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Relationship, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: ConsentLimitsControl, source: E7_2_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10467, name: "Manage/track applicant data"
// APQC PCF 8.0, element 10467, definition: "Keeping track of all the information about the candidates who apply for jobs. Use applicant-tracking systems that can be accessed online as a central location and database for recruitment efforts."
export const e7_2_5_3: Element = {
  id: "7.2.5.3", level: 4, parent: E7_2_5,
  pcf_id: 10467,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.69), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Relationship, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: ConsentLimitsControl, source: E7_2_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20124, name: "Complete position classification and level of experience"
// APQC PCF 8.0, element 20124, definition: "Identifying the requirements for the position to be filled. Determine the experience and skills necessary to perform the tasks outlined."
export const e7_2_5_3_1: Element = {
  id: "7.2.5.3.1", level: 5, parent: E7_2_5_3,
  pcf_id: 20124,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("complete", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Relationship, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Relationship, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10468, name: "Archive and retain records of non-hires"
// APQC PCF 8.0, element 10468, definition: "Retaining and storing the records of the candidates who were rejected and not hired to ensure future availability in case the need arises. Create a centralized repository of profiles. Label these records in order to readily identify them. Add remarks for any future consideration."
export const e7_2_5_4: Element = {
  id: "7.2.5.4", level: 4, parent: E7_2_5,
  pcf_id: 10468,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("archive", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Relationship, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: ConsentLimitsControl, source: E7_2_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure future availability in case the need arises", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};
