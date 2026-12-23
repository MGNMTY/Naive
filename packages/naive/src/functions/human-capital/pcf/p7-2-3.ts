// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E7, E7_2, E7_2_3, E7_2_4, E7_7_3, E7_7_4, E7_7_7, E7_7_8 } from "./handles.ts";
import { E6_2_1 } from "../../customer-service/pcf/handles.ts";
import { E3_5_7 } from "../../marketing-and-sales/pcf/handles.ts";
import { E5_3_3, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, DecisionTemplate, EventTemplate, ProcessTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Meeting } from "../../../records/types/meeting.record.ts";
import { Role } from "../../../records/types/role.record.ts";
import { Skill } from "../../../records/types/skill.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const SelectionToolsFixedBeforeTheFirstInterviewControl = owed("selection-tools-fixed-before-the-first-interview", "control", "a rule the function views name, with no module yet", "rule that the selection tools are fixed before the first interview");
const SelectionDecision = owed("selection", "decision", "a decision kind with no module yet", "selection");
const JobRequisition = owed("job-requisition", "record-type", "the function views name it; its schema is not built");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const HumanCapitalAgent = owed("human-capital-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CandidateAcceptedIntoPool = owed("candidate-accepted-into-pool", "trigger", "an event with no module yet", "a candidate is accepted into the pool");

// APQC PCF 8.0, element 20123, name: "Screen and select candidates"
// APQC PCF 8.0, element 20123, definition: "Evaluating and selecting potential employees through interviews, tests, etc."
// Ours, printed from the slots below, name: "Make the assessment of each candidate for an open role"
// Ours, printed from the slots below, definition: "Make the assessment of each candidate for an open role, so that whether each candidate for an open role is good enough is known from evidence, and something is done about it. What is looked at is stated by the relationship record. It is held against the job requisition record, the role record and the skill record. The evidence is stated by the relationship record and the meeting record. What was found is stated by the relationship record. Who judges is stated by the decision rights record. What is done about it is stated by the selection decision. It starts when a candidate is accepted into the pool. It reads the job requisition, relationship, role, skill and meeting records. It is held to the rule that the selection tools are fixed before the first interview. The human capital agent performs it. It writes the relationship and job requisition records. It records the selection decision."
export const e7_2_3: Element = {
  id: "7.2.3", level: 3, parent: E7_2,
  pcf_id: 20123,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.63), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Relationship, words: "each candidate for an open role" }, {
    of: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    against: proposed([{ record: JobRequisition }, { record: Role }, { record: Skill }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Relationship }, { record: Meeting }], TEMPLATE_DRAFT),
    found: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ decision: SelectionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E3_5_7,"kind":"mechanism"},{"to":E5_3_3,"kind":"mechanism"},{"to":E5_4_2,"kind":"mechanism"},{"to":E7_2_4,"kind":"input"},{"to":E7_7_7,"kind":"input"},{"to":E7_7_8,"kind":"input"},{"to":E6_2_1,"kind":"mechanism"},{"to":E7_7_3,"kind":"input"},{"to":E7_7_4,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10456, name: "Identify and deploy candidate selection tools"
// APQC PCF 8.0, element 10456, definition: "Identifying and implementing tools for the selection of candidates. Recognize candidate selection tools such as screening, telephone interviews, hiring manager interviews, drug testing, and skills assessment. Effectively deploy these tools to check if the candidates fit in the workplace or not, as well as to ensure workplace safety."
// Ours, printed from the slots below, name: "Set the process for judging candidates"
// Ours, printed from the slots below, definition: "Set the process for judging candidates, so that judging candidates comes out the same way each time, whoever does the work. What starts it is stated by the job requisition record. What it takes in is stated by the relationship record. The steps are stated by the job requisition record. The rules it is held to are stated by the job requisition record. What comes out is stated by the selection decision. Whether it goes right is seen from nothing, because no reading says whether the way candidates are judged picks the right people. Who answers for it is stated by the job requisition record. It starts when a candidate is accepted into the pool. It reads the job requisition, role and skill records. It is held to the rule that the selection tools are fixed before the first interview. The human capital agent performs it. It writes the job requisition record."
export const e7_2_3_1: Element = {
  id: "7.2.3.1", level: 4, parent: E7_2_3,
  pcf_id: 10456,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.63), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: JobRequisition, words: "judging candidates" }, {
    start: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    uses: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    steps: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    rules: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    result: proposed({ decision: SelectionDecision }, TEMPLATE_DRAFT),
    watched: proposed({ none: "no reading says whether the way candidates are judged picks the right people" }, TEMPLATE_DRAFT),
    owner: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JobRequisition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JobRequisition, place: "inside" },
    { record: Role, place: "inside" },
    { record: Skill, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SelectionToolsFixedBeforeTheFirstInterviewControl, source: E7_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure workplace safety", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10457, name: "Interview candidates"
// APQC PCF 8.0, element 10457, definition: "Assessing the candidates by their performance in the interviews. Conduct HR interview, technical interview, hiring manager interview, etc. Understand the mindset of the candidate, and comprehend his/her personal and professional lives."
// Ours, printed from the slots below, name: "Hold each event for interviewing a candidate"
// Ours, printed from the slots below, definition: "Hold each event for interviewing a candidate, so that the people interviewing a candidate needs settle in one sitting what they could not settle apart. What it is for is stated by the job requisition record. Who must be there is stated by the meeting record. When and where is stated by the meeting record. What is gone through is stated by the meeting record and the job requisition record. What came out of it is stated by the relationship record. It starts when the job requisition record is written. It reads the job requisition, relationship and meeting records. It is held to the rule that the selection tools are fixed before the first interview. The human capital agent performs it. It writes the relationship record."
export const e7_2_3_2: Element = {
  id: "7.2.3.2", level: 4, parent: E7_2_3,
  pcf_id: 10457,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("hold", TEMPLATE_DRAFT) },
  object: proposed(objectOf(EventTemplate, { of: Relationship, words: "interviewing a candidate" }, {
    purpose: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    people: proposed({ record: Meeting }, TEMPLATE_DRAFT),
    when: proposed({ record: Meeting }, TEMPLATE_DRAFT),
    agenda: proposed([{ record: Meeting }, { record: JobRequisition }], TEMPLATE_DRAFT),
    outcome: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Relationship, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JobRequisition, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Meeting, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SelectionToolsFixedBeforeTheFirstInterviewControl, source: E7_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10458, name: "Test candidates"
// APQC PCF 8.0, element 10458, definition: "Examining the candidates through tests. Prepare tools such as aptitude, technical, and grammar tests. Test the skills of the candidate through a written, oral, or computerized test."
// Ours, printed from the slots below, name: "Make the assessment of a candidate's skill in a test"
// Ours, printed from the slots below, definition: "Make the assessment of a candidate's skill in a test, so that whether a candidate's skill in a test is good enough is known from evidence, and something is done about it. What is looked at is stated by the relationship record. It is held against the skill record and the job requisition record. The evidence is stated by the relationship record. What was found is stated by the relationship record. Who judges is stated by the decision rights record. What is done about it is stated by the selection decision. It starts when the job requisition record is written. It reads the job requisition, relationship and skill records. It is held to the rule that the selection tools are fixed before the first interview. The human capital agent performs it. It writes the relationship record."
export const e7_2_3_3: Element = {
  id: "7.2.3.3", level: 4, parent: E7_2_3,
  pcf_id: 10458,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Skill, words: "a candidate's skill in a test" }, {
    of: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    against: proposed([{ record: Skill }, { record: JobRequisition }], TEMPLATE_DRAFT),
    evidence: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    found: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ decision: SelectionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Relationship, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JobRequisition, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Skill, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SelectionToolsFixedBeforeTheFirstInterviewControl, source: E7_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10459, name: "Select and reject candidates"
// APQC PCF 8.0, element 10459, definition: "Approving the deserving candidates, and rejecting the others. Examining the performance of candidates. Ensure candidates would fit well with the organization. (Assess performance from Interview candidates [10457] and Test candidates [10458].)"
// Ours, printed from the slots below, name: "Make the decision about whether to choose or turn down a candidate"
// Ours, printed from the slots below, definition: "Make the decision about whether to choose or turn down a candidate, so that the choice about whether to choose or turn down a candidate is made once, by the one who may make it, for reasons that can be read later. The question is stated by the job requisition record. What could be chosen is stated by the relationship record. The options are judged by the role record and the job requisition record. What is known about each option is stated by the relationship record. Who may decide is stated by the decision rights record. What follows from it is stated by the relationship record. It starts when the job requisition record is written. It reads the relationship, job requisition and role records. It is held to the rule that the selection tools are fixed before the first interview. The founder performs it. It writes the relationship record. It records the selection decision."
export const e7_2_3_4: Element = {
  id: "7.2.3.4", level: 4, parent: E7_2_3,
  pcf_id: 10459,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.69), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Relationship, words: "whether to choose or turn down a candidate" }, {
    question: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    options: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Role }, { record: JobRequisition }], TEMPLATE_DRAFT),
    evidence: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
