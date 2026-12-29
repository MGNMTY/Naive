import { E7_2_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent, SelectionDecision, SelectionToolsFixedBeforeTheFirstInterviewControl } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Role } from "../../../../../records/types/role.record.ts";
import { Skill } from "../../../../../records/types/skill.record.ts";
import { AssessmentTool } from "../../../../../records/types/assessment-tool.record.ts";
import { JobRequisition } from "../../../../../records/types/job-requisition.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10456, name: "Identify and deploy candidate selection tools"
// APQC PCF 8.0, element 10456, definition: "Identifying and implementing tools for the selection of candidates. Recognize candidate selection tools such as screening, telephone interviews, hiring manager interviews, drug testing, and skills assessment. Effectively deploy these tools to check if the candidates fit in the workplace or not, as well as to ensure workplace safety."
// Ours, printed from the slots below, name: "Set the process for judging candidates"
// Ours, printed from the slots below, definition: "Set the process for judging candidates, so that judging candidates comes out the same way each time, whoever does the work. What starts it is stated by the job requisition record. What it takes in is stated by the relationship record. The steps are stated by the job requisition record. The rules it is held to are stated by the job requisition record. What comes out is stated by the selection decision. Whether it goes right is seen from nothing, because no reading says whether the way candidates are judged picks the right people. Who answers for it is stated by the job requisition record. It starts when a candidate is accepted into the pool. It reads the job requisition, role and skill records. It is held to the rule that the selection tools are fixed before the first interview. The human capital agent performs it. It writes the job requisition and assessment tool records."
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
  outputs: [
    { record: JobRequisition, type: "stored", place: "inside" },
    { record: AssessmentTool, type: "stored", place: "inside" },
  ],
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
