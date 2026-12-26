import { E8_3_8, E8_3_8_5 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AccessReview, AccessReviewComputation, ItAgent } from "../../../../shared/owed.ts";
import { ActivityAssignments } from "../../../../../records/types/activity-assignments.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { UserAccount } from "../../../../../records/types/user-account.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";

// APQC PCF 8.0, element 20761, name: "Audit IT user identity and authorization systems"
// APQC PCF 8.0, element 20761, definition: "Examine the processes responsible for reviewing IT user identity and authorization."
// Ours, printed from the slots below, name: "Carry out the assessment of the fit between what each user may do and what their work needs"
// Ours, printed from the slots below, definition: "Carry out the assessment of the fit between what each user may do and what their work needs, so that whether the fit between what each user may do and what their work needs is good enough is known from evidence, and something is done about it. What is looked at is stated by the permission record. It is held against the delegation record and the team plan record. The evidence is stated by the people record and the permission record. What was found is stated by access review, which activity 8.3.8.5 computes. Who judges is stated by the activity assignments record. What is done about it is stated by the permission record. It starts when the permission record is written. It reads the people, team plan, permission and connection records. It is held to the delegation record. The IT agent performs it. It writes the user account and request records. It computes access review."
export const e8_3_8_5: Element = {
  id: "8.3.8.5", level: 4, parent: E8_3_8,
  pcf_id: 20761,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Permission, words: "the fit between what each user may do and what their work needs" }, {
    of: proposed({ record: Permission }, TEMPLATE_DRAFT),
    against: proposed([{ record: Delegation }, { record: TeamPlan }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: People }, { record: Permission }], TEMPLATE_DRAFT),
    found: proposed({ computed: AccessReviewComputation, from: E8_3_8_5 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: AccessReview, type: "computed", place: "inside", by: AccessReviewComputation },
    { record: UserAccount, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Permission, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Delegation, source: E8_3_8 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
