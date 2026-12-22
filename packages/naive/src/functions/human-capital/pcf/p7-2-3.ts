// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E7, E7_2, E7_2_3, E7_2_4, E7_7_3, E7_7_4, E7_7_7, E7_7_8 } from "./handles.ts";
import { E6_2_1 } from "../../customer-service/pcf/handles.ts";
import { E3_5_7 } from "../../marketing-and-sales/pcf/handles.ts";
import { E5_3_3, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { SelectionToolsFixedBeforeTheFirstInterviewControl } from "../../metamodel/owed-controls.ts";
import { SelectionDecision } from "../../metamodel/owed-decisions.ts";
import { JobRequisition, Relationship } from "../../metamodel/owed-records.ts";
import { Founder, HumanCapitalAgent } from "../../metamodel/owed-roles.ts";
import { CandidateAcceptedIntoPool } from "../../metamodel/owed-triggers.ts";
import { Meeting } from "../../../records/types/meeting.record.ts";
import { Role } from "../../../records/types/role.record.ts";
import { Skill } from "../../../records/types/skill.record.ts";

// APQC PCF 8.0, element 20123, name: "Screen and select candidates"
// APQC PCF 8.0, element 20123, definition: "Evaluating and selecting potential employees through interviews, tests, etc."
export const e7_2_3: Element = {
  id: "7.2.3", level: 3, parent: E7_2,
  pcf_id: 20123,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.63), content: proposed("screen", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: SelectionDecision, type: "stored", place: "inside" },
    { record: Relationship, type: "stored", place: "inside" },
    { record: JobRequisition, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: JobRequisition, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Role, place: "inside" },
    { record: Skill, place: "inside" },
    { record: Meeting, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: SelectionToolsFixedBeforeTheFirstInterviewControl, source: E7 }], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: CandidateAcceptedIntoPool }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E3_5_7,"kind":"mechanism"},{"to":E5_3_3,"kind":"mechanism"},{"to":E5_4_2,"kind":"mechanism"},{"to":E7_2_4,"kind":"input"},{"to":E7_7_7,"kind":"input"},{"to":E7_7_8,"kind":"input"},{"to":E6_2_1,"kind":"mechanism"},{"to":E7_7_3,"kind":"input"},{"to":E7_7_4,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10456, name: "Identify and deploy candidate selection tools"
// APQC PCF 8.0, element 10456, definition: "Identifying and implementing tools for the selection of candidates. Recognize candidate selection tools such as screening, telephone interviews, hiring manager interviews, drug testing, and skills assessment. Effectively deploy these tools to check if the candidates fit in the workplace or not, as well as to ensure workplace safety."
export const e7_2_3_1: Element = {
  id: "7.2.3.1", level: 4, parent: E7_2_3,
  pcf_id: 10456,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.63), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: JobRequisition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JobRequisition, place: "inside" },
    { record: Role, place: "inside" },
    { record: Skill, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SelectionToolsFixedBeforeTheFirstInterviewControl, source: E7_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure workplace safety", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10457, name: "Interview candidates"
// APQC PCF 8.0, element 10457, definition: "Assessing the candidates by their performance in the interviews. Conduct HR interview, technical interview, hiring manager interview, etc. Understand the mindset of the candidate, and comprehend his/her personal and professional lives."
export const e7_2_3_2: Element = {
  id: "7.2.3.2", level: 4, parent: E7_2_3,
  pcf_id: 10457,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("interview", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Relationship, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JobRequisition, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Meeting, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SelectionToolsFixedBeforeTheFirstInterviewControl, source: E7_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10458, name: "Test candidates"
// APQC PCF 8.0, element 10458, definition: "Examining the candidates through tests. Prepare tools such as aptitude, technical, and grammar tests. Test the skills of the candidate through a written, oral, or computerized test."
export const e7_2_3_3: Element = {
  id: "7.2.3.3", level: 4, parent: E7_2_3,
  pcf_id: 10458,
  verb: { generic: hole("not derived yet"), content: proposed("test", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Relationship, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JobRequisition, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Skill, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SelectionToolsFixedBeforeTheFirstInterviewControl, source: E7_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10459, name: "Select and reject candidates"
// APQC PCF 8.0, element 10459, definition: "Approving the deserving candidates, and rejecting the others. Examining the performance of candidates. Ensure candidates would fit well with the organization. (Assess performance from Interview candidates [10457] and Test candidates [10458].)"
export const e7_2_3_4: Element = {
  id: "7.2.3.4", level: 4, parent: E7_2_3,
  pcf_id: 10459,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.69), content: proposed("select", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: SelectionDecision, type: "stored", place: "inside" },
    { record: Relationship, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: JobRequisition, place: "inside" },
    { record: Role, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
