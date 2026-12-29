import { E8_3_5, E8_3_5_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItSecurityReview, ItSecurityReviewComputation } from "../../../../shared/owed.ts";
import { ActivityAssignments } from "../../../../../records/types/activity-assignments.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../../../records/types/corrective-action.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20740, name: "Review and monitor application security controls"
// APQC PCF 8.0, element 20740, definition: "Identifying, examining, and reviewing security control for IT applications. Test, analyze, and implement security protocols in order to safeguard IT applications."
// Ours, printed from the slots below, name: "Carry out the assessment of the protection built into each application"
// Ours, printed from the slots below, definition: "Carry out the assessment of the protection built into each application, so that whether the protection built into each application is good enough is known from evidence, and something is done about it. What is looked at is stated by the configuration item record and the connection record. It is held against the control record. The evidence is stated by the permission record and the connection record. What was found is stated by it security review, which activity 8.3.5.5 computes. Who judges is stated by the activity assignments record. What is done about it is stated by the corrective action record. It starts when the configuration item record is written. It reads the control, permission, connection and configuration item records. It is held to the decision rights record. The IT agent performs it. It writes the request record. It computes it security review."
export const e8_3_5_5: Element = {
  id: "8.3.5.5", level: 4, parent: E8_3_5,
  pcf_id: 20740,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ConfigurationItem, words: "the protection built into each application" }, {
    of: proposed([{ record: ConfigurationItem }, { record: Connection }], TEMPLATE_DRAFT),
    against: proposed({ record: Control }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Permission }, { record: Connection }], TEMPLATE_DRAFT),
    found: proposed({ computed: ItSecurityReviewComputation, from: E8_3_5_5 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItSecurityReview, type: "computed", place: "inside", by: ItSecurityReviewComputation },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Control, place: "inside" },
    { record: Permission, place: "inside" },
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("safeguard IT applications", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
