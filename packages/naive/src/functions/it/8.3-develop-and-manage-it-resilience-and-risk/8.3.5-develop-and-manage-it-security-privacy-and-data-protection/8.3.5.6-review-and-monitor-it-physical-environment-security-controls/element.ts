import { E8_3_5, E8_3_5_6 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItSecurityReview, ItSecurityReviewComputation } from "../../../../shared/owed.ts";
import { AccessGrant } from "../../../../../records/types/access-grant.record.ts";
import { ActivityAssignments } from "../../../../../records/types/activity-assignments.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../../../records/types/corrective-action.record.ts";

// APQC PCF 8.0, element 20741, name: "Review and monitor IT physical environment security controls"
// APQC PCF 8.0, element 20741, definition: "Identifying and examining security controls for physical environment of information technology such as business facilities, equipment, and resources."
// Ours, printed from the slots below, name: "Carry out the assessment of the safety of the rooms and equipment that company systems run on"
// Ours, printed from the slots below, definition: "Carry out the assessment of the safety of the rooms and equipment that company systems run on, so that whether the safety of the rooms and equipment that company systems run on is good enough is known from evidence, and something is done about it. What is looked at is stated by the access grant record and the configuration item record. It is held against the control record. The evidence is stated by the access grant record. What was found is stated by it security review, which activity 8.3.5.6 computes. Who judges is stated by the activity assignments record. What is done about it is stated by the corrective action record. It starts when an obligation is added, a connection is added or the IT security review falls due. It reads the control, access grant and configuration item records. It is held to the decision rights record. The IT agent performs it. It computes it security review."
export const e8_3_5_6: Element = {
  id: "8.3.5.6", level: 4, parent: E8_3_5,
  pcf_id: 20741,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.37), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: AccessGrant, words: "the safety of the rooms and equipment that company systems run on" }, {
    of: proposed([{ record: AccessGrant }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    against: proposed({ record: Control }, TEMPLATE_DRAFT),
    evidence: proposed({ record: AccessGrant }, TEMPLATE_DRAFT),
    found: proposed({ computed: ItSecurityReviewComputation, from: E8_3_5_6 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItSecurityReview, type: "computed", place: "inside", by: ItSecurityReviewComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Control, place: "inside" },
    { record: AccessGrant, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
