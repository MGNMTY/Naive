import { E6_2_1 } from "../../../customer-service/handles.ts";
import { E7, E7_2, E7_2_4, E7_7_3, E7_7_4, E7_7_7, E7_7_8 } from "../../handles.ts";
import { E3_5_7 } from "../../../marketing-and-sales/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_3_3, E5_4_2 } from "../../../service-delivery/handles.ts";
import { HumanCapitalAgent, SelectionDecision, SelectionToolsFixedBeforeTheFirstInterviewControl } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Meeting } from "../../../../records/types/meeting.record.ts";
import { Role } from "../../../../records/types/role.record.ts";
import { Skill } from "../../../../records/types/skill.record.ts";
import { AssessmentTool } from "../../../../records/types/assessment-tool.record.ts";
import { CandidateAssessment } from "../../../../records/types/candidate-assessment.record.ts";
import { JobRequisition } from "../../../../records/types/job-requisition.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const CandidateAcceptedIntoPool = owed("candidate-accepted-into-pool", "trigger", "an event with no module yet", "a candidate is accepted into the pool");

// APQC PCF 8.0, element 20123, name: "Screen and select candidates"
// APQC PCF 8.0, element 20123, definition: "Evaluating and selecting potential employees through interviews, tests, etc."
// Ours, printed from the slots below, name: "Make the assessment of each candidate for an open role"
// Ours, printed from the slots below, definition: "Make the assessment of each candidate for an open role, so that whether each candidate for an open role is good enough is known from evidence, and something is done about it. What is looked at is stated by the relationship record. It is held against the job requisition record, the role record and the skill record. The evidence is stated by the relationship record and the meeting record. What was found is stated by the relationship record. Who judges is stated by the decision rights record. What is done about it is stated by the selection decision. It starts when a candidate is accepted into the pool. It reads the job requisition, relationship, role, skill and meeting records. It is held to the rule that the selection tools are fixed before the first interview. The human capital agent performs it. It writes the relationship, job requisition, assessment tool and candidate assessment records. It records the selection decision."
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
    { record: AssessmentTool, type: "stored", place: "inside" },
    { record: CandidateAssessment, type: "stored", place: "inside" },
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
