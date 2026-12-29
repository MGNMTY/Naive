import { BUSINESS } from "../../../../core/element-id.ts";
import { E12_2, E12_2_1_3 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { RelationshipTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { ExternalRelationshipsAgent, RecordTheObligationRequest, RelationshipReview, RelationshipReviewComputation, ResponsibleExecutiveDecision, StakeholderProfile } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { AdviceGiven } from "../../../../records/types/advice-given.record.ts";
import { AdvocacyPosition } from "../../../../records/types/advocacy-position.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../records/types/delegation.record.ts";
import { IndustryAnatomy } from "../../../../records/types/industry-anatomy.record.ts";
import { Interaction } from "../../../../records/types/interaction.record.ts";
import { Meeting } from "../../../../records/types/meeting.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Party } from "../../../../records/types/party.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";
import { RelationshipAssessment } from "../../../../records/types/relationship-assessment.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const AffectingRuleNamed = owed("affecting-rule-named", "trigger", "an event with no module yet", "a rule that affects the business is named by an obligation or a risk");
const AffectingAuthorityNamed = owed("affecting-authority-named", "trigger", "an event with no module yet", "an authority that affects the business is named by an obligation or a risk");
const RelationshipReviewDue = owed("relationship-review-due", "trigger", "a schedule with no module yet", "a relationship's review falls due");

// APQC PCF 8.0, element 11038, name: "Manage government relations"
// APQC PCF 8.0, element 11038, definition: "Persuading public and government policy at the local, regional, national, and global level (subject to government regulations)."
// Ours, printed from the slots below, name: "Manage the relationship with government at every level"
// Ours, printed from the slots below, definition: "Manage the relationship with government at every level, so that government at every level and the business both keep getting what they stay for. The other side is stated by the relationship record and the party record. What the business gets from it is stated by the stakeholder profile record. What the business owes them is stated by the obligation record. Who speaks to them, and how often, is stated by the relationship record and the responsible executive decision. What has passed between them is stated by the meeting record and the interaction record. How it stands now is seen from relationship review, which activity 12.2.1.3 computes. It starts when a rule that affects the business is named by an obligation or a risk, an authority that affects the business is named by an obligation or a risk or a relationship's review falls due. It reads the obligation, risk, industry anatomy, stakeholder profile, people and advocacy position records. It is held to the delegation, decision rights and publication policy records. The external relationships agent performs it. It writes the relationship, meeting, relationship assessment and advice given records. It records the responsible executive decision. It raises a request to record the obligation. It computes relationship review."
export const e12_2_1: Element = {
  id: "12.2.1", level: 3, parent: E12_2,
  pcf_id: 11038,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.57), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RelationshipTemplate, { of: Relationship, words: "government at every level" }, {
    party: proposed([{ record: Relationship }, { record: Party }], TEMPLATE_DRAFT),
    gives: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    owed: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    contact: proposed([{ record: Relationship }, { decision: ResponsibleExecutiveDecision }], TEMPLATE_DRAFT),
    history: proposed([{ record: Meeting }, { record: Interaction }], TEMPLATE_DRAFT),
    health: proposed({ computed: RelationshipReviewComputation, from: E12_2_1_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Relationship, type: "stored", place: "inside" },
    { record: Meeting, type: "stored", place: "inside" },
    { record: RelationshipReview, type: "computed", place: "inside", by: RelationshipReviewComputation },
    { record: ResponsibleExecutiveDecision, type: "stored", place: "inside" },
    { record: RecordTheObligationRequest, type: "stored", place: "inside" },
    { record: RelationshipAssessment, type: "stored", place: "inside" },
    { record: AdviceGiven, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: People, place: "inside" },
    { record: AdvocacyPosition, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: Delegation, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
    { ref: PublicationPolicy, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: AffectingRuleNamed },
    { kind: "event", ref: AffectingAuthorityNamed },
    { kind: "schedule", ref: RelationshipReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
