import { E7_2_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, SelectionDecision } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Role } from "../../../../../records/types/role.record.ts";
import { JobRequisition } from "../../../../../records/types/job-requisition.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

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
