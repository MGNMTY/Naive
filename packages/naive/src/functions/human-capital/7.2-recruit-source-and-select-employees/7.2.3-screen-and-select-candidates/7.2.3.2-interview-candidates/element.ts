import { E7_2_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { EventTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent, SelectionToolsFixedBeforeTheFirstInterviewControl } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Meeting } from "../../../../../records/types/meeting.record.ts";
import { CandidateAssessment } from "../../../../../records/types/candidate-assessment.record.ts";
import { JobRequisition } from "../../../../../records/types/job-requisition.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10457, name: "Interview candidates"
// APQC PCF 8.0, element 10457, definition: "Assessing the candidates by their performance in the interviews. Conduct HR interview, technical interview, hiring manager interview, etc. Understand the mindset of the candidate, and comprehend his/her personal and professional lives."
// Ours, printed from the slots below, name: "Hold each event for interviewing a candidate"
// Ours, printed from the slots below, definition: "Hold each event for interviewing a candidate, so that the people interviewing a candidate needs settle in one sitting what they could not settle apart. What it is for is stated by the job requisition record. Who must be there is stated by the meeting record. When and where is stated by the meeting record. What is gone through is stated by the meeting record and the job requisition record. What came out of it is stated by the relationship record. It starts when the job requisition record is written. It reads the job requisition, relationship and meeting records. It is held to the rule that the selection tools are fixed before the first interview. The human capital agent performs it. It writes the candidate assessment record."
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
  outputs: [{ record: CandidateAssessment, type: "stored", place: "inside" }],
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
