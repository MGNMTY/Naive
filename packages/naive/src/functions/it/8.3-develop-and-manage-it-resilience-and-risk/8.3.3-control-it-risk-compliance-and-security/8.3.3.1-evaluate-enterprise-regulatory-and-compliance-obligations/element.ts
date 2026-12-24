import { E8_3_3, E8_3_3_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItThreatAssessment, ItThreatAssessmentComputation } from "../../../../shared/owed.ts";
import { ActivityAssignments } from "../../../../../records/types/activity-assignments.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 20722, name: "Evaluate enterprise regulatory and compliance obligations"
// APQC PCF 8.0, element 20722, definition: "Evaluation of dynamic, strategic, and integrated approach to manage regulatory requirements and compliance obligations."
// Ours, printed from the slots below, name: "Carry out the assessment of the way company systems meet the business's legal duties"
// Ours, printed from the slots below, definition: "Carry out the assessment of the way company systems meet the business's legal duties, so that whether the way company systems meet the business's legal duties is good enough is known from evidence, and something is done about it. What is looked at is stated by the policy record and the configuration item record. It is held against the obligation record. The evidence is stated by the obligation record. What was found is stated by it threat assessment, which activity 8.3.3.1 computes. Who judges is stated by the activity assignments record. What is done about it is stated by the control record. It starts when an obligation is added, a new threat is identified, a connection is added or the quarterly review falls due. It reads the obligation and policy records. It is held to the decision rights record. The IT agent performs it. It computes it threat assessment."
export const e8_3_3_1: Element = {
  id: "8.3.3.1", level: 4, parent: E8_3_3,
  pcf_id: 20722,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.54), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Obligation, words: "the way company systems meet the business's legal duties" }, {
    of: proposed([{ record: Policy }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    against: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    found: proposed({ computed: ItThreatAssessmentComputation, from: E8_3_3_1 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ record: Control }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItThreatAssessment, type: "computed", place: "inside", by: ItThreatAssessmentComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Policy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to manage regulatory requirements and compliance obligations", DEFINITION_CUE, 0.86, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
