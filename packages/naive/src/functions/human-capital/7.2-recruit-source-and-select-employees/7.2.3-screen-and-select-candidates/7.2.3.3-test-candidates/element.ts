import { E7_2_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent, SelectionDecision, SelectionToolsFixedBeforeTheFirstInterviewControl } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Skill } from "../../../../../records/types/skill.record.ts";
import { CandidateAssessment } from "../../../../../records/types/candidate-assessment.record.ts";
import { JobRequisition } from "../../../../../records/types/job-requisition.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10458, name: "Test candidates"
// APQC PCF 8.0, element 10458, definition: "Examining the candidates through tests. Prepare tools such as aptitude, technical, and grammar tests. Test the skills of the candidate through a written, oral, or computerized test."
// Ours, printed from the slots below, name: "Make the assessment of a candidate's skill in a test"
// Ours, printed from the slots below, definition: "Make the assessment of a candidate's skill in a test, so that whether a candidate's skill in a test is good enough is known from evidence, and something is done about it. What is looked at is stated by the relationship record. It is held against the skill record and the job requisition record. The evidence is stated by the relationship record. What was found is stated by the relationship record. Who judges is stated by the decision rights record. What is done about it is stated by the selection decision. It starts when the job requisition record is written. It reads the job requisition, relationship and skill records. It is held to the rule that the selection tools are fixed before the first interview. The human capital agent performs it. It writes the candidate assessment record."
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
  outputs: [{ record: CandidateAssessment, type: "stored", place: "inside" }],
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
