import { BUSINESS } from "../../../../core/element-id.ts";
import { E12_2, E12_2_3_2 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { RelationshipTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { ExternalRelationshipsAgent, JoinKeepOrLeaveDecision, MembershipAgreementAndFeeRequest, RelationshipReview, RelationshipReviewComputation, StakeholderAgreement, StakeholderProfile } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { IndustryAnatomy } from "../../../../records/types/industry-anatomy.record.ts";
import { Interaction } from "../../../../records/types/interaction.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { Partner } from "../../../../records/types/partner.record.ts";
import { Party } from "../../../../records/types/party.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const TradeGroupProposed = owed("trade-group-proposed", "trigger", "an event with no module yet", "a trade group is proposed");
const MembershipRenewalDue = owed("membership-renewal-due", "trigger", "a schedule with no module yet", "a membership's renewal falls due");
const MembershipReviewFailed = owed("membership-review-failed", "trigger", "an event with no module yet", "a membership's review shows it no longer serves its purpose");

// APQC PCF 8.0, element 11040, name: "Manage relations with trade or industry groups"
// APQC PCF 8.0, element 11040, definition: "Managing relations with organizations established and financed by businesses that operate in a specific industry. Participate in public relations actions such as lobbying and publishing, advertising, education, and political donations."
// Ours, printed from the slots below, name: "Manage the relationship with trade and industry groups"
// Ours, printed from the slots below, definition: "Manage the relationship with trade and industry groups, so that trade and industry groups and the business both keep getting what they stay for. The other side is stated by the relationship record and the party record. What the business gets from it is stated by the relationship record and the stakeholder profile record. What the business owes them is stated by the stakeholder agreement record. Who speaks to them, and how often, is stated by the relationship record. What has passed between them is stated by the interaction record. How it stands now is seen from relationship review, which activity 12.2.3.2 computes. It starts when a trade group is proposed, a membership's renewal falls due or a membership's review shows it no longer serves its purpose. It reads the industry anatomy, goal, budget, money summary, stakeholder profile, stakeholder agreement and partner records. It is held to the decision rights record. The external relationships agent performs it. It writes the relationship record. It records the join, keep or leave decision. It raises a membership agreement and fee request. It computes relationship review."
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
    { record: Partner, place: "inside" },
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
