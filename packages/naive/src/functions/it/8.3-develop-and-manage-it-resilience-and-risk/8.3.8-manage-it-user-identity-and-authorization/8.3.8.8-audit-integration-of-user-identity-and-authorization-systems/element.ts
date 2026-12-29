import { E8_3_8, E8_3_8_8 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AccessReview, AccessReviewComputation, ItAgent } from "../../../../shared/owed.ts";
import { ActivityAssignments } from "../../../../../records/types/activity-assignments.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 20764, name: "Audit integration of user identity and authorization systems"
// APQC PCF 8.0, element 20764, definition: "Reviewing the processes responsible for integration of user identity and access authorization in order to confirm that all the required regulations are followed."
// Ours, printed from the slots below, name: "Carry out the assessment of the match between what each connected system can reach and what was permitted"
// Ours, printed from the slots below, definition: "Carry out the assessment of the match between what each connected system can reach and what was permitted, so that whether the match between what each connected system can reach and what was permitted is good enough is known from evidence, and something is done about it. What is looked at is stated by the connection record. It is held against the permission record. The evidence is stated by the connection record and the permission record. What was found is stated by access review, which activity 8.3.8.8 computes. Who judges is stated by the activity assignments record. What is done about it is stated by the permission record. It starts when the permission record is written. It reads the connection, permission, configuration item and policy records. It is held to the delegation and decision rights records. The IT agent performs it. It writes the request record. It computes access review."
export const e8_3_8_8: Element = {
  id: "8.3.8.8", level: 4, parent: E8_3_8,
  pcf_id: 20764,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.57), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Connection, words: "the match between what each connected system can reach and what was permitted" }, {
    of: proposed({ record: Connection }, TEMPLATE_DRAFT),
    against: proposed({ record: Permission }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Connection }, { record: Permission }], TEMPLATE_DRAFT),
    found: proposed({ computed: AccessReviewComputation, from: E8_3_8_8 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: AccessReview, type: "computed", place: "inside", by: AccessReviewComputation },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: Permission, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Policy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("confirm that all the required regulations are followed", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
