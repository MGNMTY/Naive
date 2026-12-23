// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E12_2, E12_2_3, E12_2_3_2 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ChangeTemplate, DecisionTemplate, PerformanceTemplate, RelationshipTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { IndustryAnatomy } from "../../../records/types/industry-anatomy.record.ts";
import { Interaction } from "../../../records/types/interaction.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Party } from "../../../records/types/party.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const RelationshipReviewComputation = owed("relationship-review", "computation", "a computation with no module yet");
const JoinKeepOrLeaveDecision = owed("join-keep-or-leave", "decision", "a decision kind with no module yet", "join, keep or leave");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const RelationshipReview = owed("relationship-review", "record-type", "a derived record type with no module yet");
const StakeholderAgreement = owed("stakeholder-agreement", "record-type", "the function views name it; its schema is not built");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const MembershipAgreementAndFeeRequest = owed("membership-agreement-and-fee", "request", "a request kind with no module yet", "membership agreement and fee");
const ExternalRelationshipsAgent = owed("external-relationships-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const MembershipRenewalDue = owed("membership-renewal-due", "trigger", "a schedule with no module yet", "a membership's renewal falls due");
const MembershipReviewFailed = owed("membership-review-failed", "trigger", "an event with no module yet", "a membership's review shows it no longer serves its purpose");
const TradeGroupProposed = owed("trade-group-proposed", "trigger", "an event with no module yet", "a trade group is proposed");

// APQC PCF 8.0, element 11040, name: "Manage relations with trade or industry groups"
// APQC PCF 8.0, element 11040, definition: "Managing relations with organizations established and financed by businesses that operate in a specific industry. Participate in public relations actions such as lobbying and publishing, advertising, education, and political donations."
// Ours, printed from the slots below, name: "Manage the relationship with trade and industry groups"
// Ours, printed from the slots below, definition: "Manage the relationship with trade and industry groups, so that trade and industry groups and the business both keep getting what they stay for. The other side is stated by the relationship record and the party record. What the business gets from it is stated by the relationship record and the stakeholder profile record. What the business owes them is stated by the stakeholder agreement record. Who speaks to them, and how often, is stated by the relationship record. What has passed between them is stated by the interaction record. How it stands now is seen from relationship review, which activity 12.2.3.2 computes. It starts when a trade group is proposed, a membership's renewal falls due or a membership's review shows it no longer serves its purpose. It reads the industry anatomy, goal, budget, money summary, stakeholder profile and stakeholder agreement records. It is held to the decision rights record. The external relationships agent performs it. It writes the relationship record. It records the join, keep or leave decision. It raises a membership agreement and fee request. It computes relationship review."
export const e12_2_3: Element = {
  id: "12.2.3", level: 3, parent: E12_2,
  pcf_id: 11040,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RelationshipTemplate, { of: Relationship, words: "trade and industry groups" }, {
    party: proposed([{ record: Relationship }, { record: Party }], TEMPLATE_DRAFT),
    gives: proposed([{ record: Relationship }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    owed: proposed({ record: StakeholderAgreement }, TEMPLATE_DRAFT),
    contact: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    history: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    health: proposed({ computed: RelationshipReviewComputation, from: E12_2_3_2 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Relationship, type: "stored", place: "inside" },
    { record: RelationshipReview, type: "computed", place: "inside", by: RelationshipReviewComputation },
    { record: JoinKeepOrLeaveDecision, type: "stored", place: "inside" },
    { record: MembershipAgreementAndFeeRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: IndustryAnatomy, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: StakeholderAgreement, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: TradeGroupProposed },
    { kind: "schedule", ref: MembershipRenewalDue },
    { kind: "event", ref: MembershipReviewFailed },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 12879, name: "Evaluate the requirements for strategic relationships"
// APQC PCF 8.0, element 12879, definition: "Determining the requirements to enter in to an agreement with trade or industry agencies. Discover what activities or processes can be conducted to provide the best mutual outcome."
// Ours, printed from the slots below, name: "Make the decision about joining a trade or industry group"
// Ours, printed from the slots below, definition: "Make the decision about joining a trade or industry group, so that the choice about joining a trade or industry group is made once, by the one who may make it, for reasons that can be read later. The question is stated by the join, keep or leave decision. What could be chosen is stated by the stakeholder profile record and the industry anatomy record. The options are judged by the goal record and the budget record. What is known about each option is stated by the relationship record and the money summary record. Who may decide is stated by the decision rights record. What follows from it is stated by the relationship record. It starts when a trade group is proposed, a membership's renewal falls due or a membership's review shows it no longer serves its purpose. It reads the industry anatomy, stakeholder profile, goal, budget and money summary records. It is held to the decision rights record. The external relationships agent performs it. It writes the relationship record. It records the join, keep or leave decision."
export const e12_2_3_1: Element = {
  id: "12.2.3.1", level: 4, parent: E12_2_3,
  pcf_id: 12879,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Relationship, words: "joining a trade or industry group" }, {
    question: proposed({ decision: JoinKeepOrLeaveDecision }, TEMPLATE_DRAFT),
    options: proposed([{ record: StakeholderProfile }, { record: IndustryAnatomy }], TEMPLATE_DRAFT),
    criteria: proposed([{ record: Goal }, { record: Budget }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Relationship }, { record: MoneySummary }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Relationship, type: "stored", place: "inside" },
    { record: JoinKeepOrLeaveDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: IndustryAnatomy, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E12_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to provide the best mutual outcome", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 12880, name: "Monitor the success of the partnerships"
// APQC PCF 8.0, element 12880, definition: "Analyzing current relationships with trade and industry groups. Ensure that the partnership in successful and make modifications where needed."
// Ours, printed from the slots below, name: "Watch the performance of each membership of a trade or industry group"
// Ours, printed from the slots below, definition: "Watch the performance of each membership of a trade or industry group, so that where each membership of a trade or industry group falls short is seen while there is still time to act. What was expected is stated by the relationship record and the goal record. What happened is stated by the relationship record and the money summary record. How far apart the two are is relationship review, which activity 12.2.3.2 computes. Why they differ is stated by relationship review, which activity 12.2.3.2 computes. What is done about it is stated by the join, keep or leave decision. It starts when the relationship record is written. It reads the relationship, stakeholder profile, goal and money summary records. It is held to the decision rights record. The external relationships agent performs it. It computes relationship review."
export const e12_2_3_2: Element = {
  id: "12.2.3.2", level: 4, parent: E12_2_3,
  pcf_id: 12880,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.51), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: Relationship, words: "each membership of a trade or industry group" }, {
    expected: proposed([{ record: Relationship }, { record: Goal }], TEMPLATE_DRAFT),
    happened: proposed([{ record: Relationship }, { record: MoneySummary }], TEMPLATE_DRAFT),
    gap: proposed({ computed: RelationshipReviewComputation, from: E12_2_3_2 }, TEMPLATE_DRAFT),
    causes: proposed({ computed: RelationshipReviewComputation, from: E12_2_3_2 }, TEMPLATE_DRAFT),
    answer: proposed({ decision: JoinKeepOrLeaveDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RelationshipReview, type: "computed", place: "inside", by: RelationshipReviewComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Goal, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 12881, name: "Extend or change the relationships"
// APQC PCF 8.0, element 12881, definition: "Providing additional information or inclusion for third party trade or industry entities; or changing existing parameters to modify the current relationship. Communicate and execute changes."
// Ours, printed from the slots below, name: "Make each change to a membership of a trade or industry group"
// Ours, printed from the slots below, definition: "Make each change to a membership of a trade or industry group, so that a membership of a trade or industry group is altered on purpose, and what depended on the old way still works. What is altered is stated by the relationship record and the stakeholder agreement record. Why it is made is stated by relationship review, which activity 12.2.3.2 computes. Whom and what it touches is stated by the relationship record and the budget record. What could go wrong is stated by nothing, because no record says what a changed membership could cost the business. How it is undone is stated by the stakeholder agreement record. It is approved only by the decision rights record. That it took hold is shown by the relationship record and the stakeholder agreement record. It starts when the relationship review record is written or the join, keep or leave decision is taken. It reads the relationship, relationship review, join, keep or leave, stakeholder agreement and budget records. It is held to the decision rights record. The external relationships agent performs it. It writes the relationship record. It raises a membership agreement and fee request."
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
