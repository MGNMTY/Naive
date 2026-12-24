import { E8_3_5, E8_3_5_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItSecurityReview, ItSecurityReviewComputation } from "../../../../shared/owed.ts";
import { ActivityAssignments } from "../../../../../records/types/activity-assignments.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 20736, name: "Assess IT regulatory and confidentiality requirements and policies"
// APQC PCF 8.0, element 20736, definition: "Evaluate principles or rules employed in controlling, directing, or managing IT services. Assessing requirements and policies related to confidentiality."
// Ours, printed from the slots below, name: "Carry out the assessment of the protection that written rules give to private information"
// Ours, printed from the slots below, definition: "Carry out the assessment of the protection that written rules give to private information, so that whether the protection that written rules give to private information is good enough is known from evidence, and something is done about it. What is looked at is stated by the policy record. It is held against the obligation record. The evidence is stated by the policy record and the obligation record. What was found is stated by it security review, which activity 8.3.5.1 computes. Who judges is stated by the activity assignments record. What is done about it is stated by the policy record. It starts when an obligation is added, a connection is added or the IT security review falls due. It reads the obligation and policy records. It is held to the decision rights record. The IT agent performs it. It computes it security review."
export const e8_3_5_1: Element = {
  id: "8.3.5.1", level: 4, parent: E8_3_5,
  pcf_id: 20736,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Policy, words: "the protection that written rules give to private information" }, {
    of: proposed({ record: Policy }, TEMPLATE_DRAFT),
    against: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Policy }, { record: Obligation }], TEMPLATE_DRAFT),
    found: proposed({ computed: ItSecurityReviewComputation, from: E8_3_5_1 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItSecurityReview, type: "computed", place: "inside", by: ItSecurityReviewComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Policy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
