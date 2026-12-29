import { E7_2_5_3 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ClassificationTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { HumanCapitalAgent } from "../../../../../shared/owed.ts";
import { owed } from "../../../../../../records/record-type.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { Skill } from "../../../../../../records/types/skill.record.ts";
import { JobRequisition } from "../../../../../../records/types/job-requisition.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 20124, name: "Complete position classification and level of experience"
// APQC PCF 8.0, element 20124, definition: "Identifying the requirements for the position to be filled. Determine the experience and skills necessary to perform the tasks outlined."
// Ours, printed from the slots below, name: "Complete the classification of applicants by position and experience"
// Ours, printed from the slots below, definition: "Complete the classification of applicants by position and experience, so that two people put the same applicants by position and experience in the same group. The groups are stated by the relationship record. Which group is part of which is stated by nothing, because the groups stand side by side and none is part of another. What puts a thing in a group is stated by the job requisition record and the skill record. Who relies on it is stated by the job requisition record. It is changed only by the decision rights record. It starts when a candidate enters the pool or a retention date passes. It reads the relationship record. It is held to the consent rule record. The human capital agent performs it. It writes the relationship and job requisition records."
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
  outputs: proposed([
    { record: Relationship, type: "stored", place: "inside" },
    { record: JobRequisition, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Relationship, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
