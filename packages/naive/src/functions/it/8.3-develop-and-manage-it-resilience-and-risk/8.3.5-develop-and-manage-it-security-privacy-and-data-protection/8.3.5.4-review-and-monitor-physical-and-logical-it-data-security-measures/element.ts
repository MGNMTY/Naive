import { E8_3_5, E8_3_5_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItSecurityReview, ItSecurityReviewComputation } from "../../../../shared/owed.ts";
import { AccessGrant } from "../../../../../records/types/access-grant.record.ts";
import { ActivityAssignments } from "../../../../../records/types/activity-assignments.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../../../records/types/corrective-action.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20739, name: "Review and monitor physical and logical IT data security measures"
// APQC PCF 8.0, element 20739, definition: "Identifying, examining, and reviewing physical and logical IT data security measures such as hardware security (smart cards), cryptographic protocols, and access control."
// Ours, printed from the slots below, name: "Carry out the assessment of the protection that locks, codes and access rules give to data"
// Ours, printed from the slots below, definition: "Carry out the assessment of the protection that locks, codes and access rules give to data, so that whether the protection that locks, codes and access rules give to data is good enough is known from evidence, and something is done about it. What is looked at is stated by the control record. It is held against the policy record. The evidence is stated by the access grant record, the permission record and the connection record. What was found is stated by it security review, which activity 8.3.5.4 computes. Who judges is stated by the activity assignments record. What is done about it is stated by the corrective action record. It starts when an obligation is added, a connection is added or the IT security review falls due. It reads the control, permission, access grant, connection and configuration item records. It is held to the decision rights record. The IT agent performs it. It writes the request and configuration item records. It computes it security review."
export const e8_3_5_4: Element = {
  id: "8.3.5.4", level: 4, parent: E8_3_5,
  pcf_id: 20739,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.51), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Control, words: "the protection that locks, codes and access rules give to data" }, {
    of: proposed({ record: Control }, TEMPLATE_DRAFT),
    against: proposed({ record: Policy }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: AccessGrant }, { record: Permission }, { record: Connection }], TEMPLATE_DRAFT),
    found: proposed({ computed: ItSecurityReviewComputation, from: E8_3_5_4 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItSecurityReview, type: "computed", place: "inside", by: ItSecurityReviewComputation },
    { record: Request, type: "stored", place: "inside" },
    { record: ConfigurationItem, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Control, place: "inside" },
    { record: Permission, place: "inside" },
    { record: AccessGrant, place: "inside" },
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
