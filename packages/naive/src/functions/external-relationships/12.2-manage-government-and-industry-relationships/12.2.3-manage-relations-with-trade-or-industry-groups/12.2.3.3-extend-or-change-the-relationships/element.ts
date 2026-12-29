import { E12_2_3, E12_2_3_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ExternalRelationshipsAgent, JoinKeepOrLeaveDecision, MembershipAgreementAndFeeRequest, RelationshipReview, RelationshipReviewComputation, StakeholderAgreement } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Partner } from "../../../../../records/types/partner.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 12881, name: "Extend or change the relationships"
// APQC PCF 8.0, element 12881, definition: "Providing additional information or inclusion for third party trade or industry entities; or changing existing parameters to modify the current relationship. Communicate and execute changes."
// Ours, printed from the slots below, name: "Make each change to a membership of a trade or industry group"
// Ours, printed from the slots below, definition: "Make each change to a membership of a trade or industry group, so that a membership of a trade or industry group is altered on purpose, and what depended on the old way still works. What is altered is stated by the relationship record and the stakeholder agreement record. Why it is made is stated by relationship review, which activity 12.2.3.2 computes. Whom and what it touches is stated by the relationship record and the budget record. What could go wrong is stated by nothing, because no record says what a changed membership could cost the business. How it is undone is stated by the stakeholder agreement record. It is approved only by the decision rights record. That it took hold is shown by the relationship record and the stakeholder agreement record. It starts when the relationship review record is written or the join, keep or leave decision is taken. It reads the partner, relationship, relationship review, join, keep or leave, stakeholder agreement and budget records. It is held to the decision rights record. The external relationships agent performs it. It writes the relationship record. It raises a membership agreement and fee request."
export const e12_2_3_3: Element = {
  id: "12.2.3.3", level: 4, parent: E12_2_3,
  pcf_id: 12881,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: StakeholderAgreement, words: "a membership of a trade or industry group" }, {
    from_to: proposed([{ record: Relationship }, { record: StakeholderAgreement }], TEMPLATE_DRAFT),
    reason: proposed({ computed: RelationshipReviewComputation, from: E12_2_3_2 }, TEMPLATE_DRAFT),
    touches: proposed([{ record: Relationship }, { record: Budget }], TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what a changed membership could cost the business" }, TEMPLATE_DRAFT),
    back: proposed({ record: StakeholderAgreement }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed([{ record: Relationship }, { record: StakeholderAgreement }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Relationship, type: "stored", place: "inside" },
    { record: MembershipAgreementAndFeeRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Partner, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: RelationshipReview, place: "inside" },
    { record: JoinKeepOrLeaveDecision, place: "inside" },
    { record: StakeholderAgreement, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E12_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to modify the current relationship", DEFINITION_CUE, 0.89, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
