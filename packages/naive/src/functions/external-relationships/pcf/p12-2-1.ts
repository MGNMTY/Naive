// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E12_2, E12_2_1, E12_2_1_3, E12_2_1_6 } from "./handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, DecisionTemplate, EventTemplate, FeedbackTemplate, PerformanceTemplate, RelationshipTemplate } from "../../metamodel/head-nouns.ts";
import { ActivityAssignments } from "../../../records/types/activity-assignments.record.ts";
import { AdvocacyPosition } from "../../../records/types/advocacy-position.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { IndustryAnatomy } from "../../../records/types/industry-anatomy.record.ts";
import { Interaction } from "../../../records/types/interaction.record.ts";
import { Meeting } from "../../../records/types/meeting.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Party } from "../../../records/types/party.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const RelationshipReviewComputation = owed("relationship-review", "computation", "a computation with no module yet");
const ResponsibleExecutiveDecision = owed("responsible-executive", "decision", "a decision kind with no module yet", "responsible executive");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const RelationshipReview = owed("relationship-review", "record-type", "a derived record type with no module yet");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const RecordTheObligationRequest = owed("record-the-obligation", "request", "a request kind with no module yet", "record the obligation");
const ExternalRelationshipsAgent = owed("external-relationships-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const AffectingAuthorityNamed = owed("affecting-authority-named", "trigger", "an event with no module yet", "an authority that affects the business is named by an obligation or a risk");
const AffectingRuleNamed = owed("affecting-rule-named", "trigger", "an event with no module yet", "a rule that affects the business is named by an obligation or a risk");
const RelationshipReviewDue = owed("relationship-review-due", "trigger", "a schedule with no module yet", "a relationship's review falls due");

// APQC PCF 8.0, element 11038, name: "Manage government relations"
// APQC PCF 8.0, element 11038, definition: "Persuading public and government policy at the local, regional, national, and global level (subject to government regulations)."
// Ours, printed from the slots below, name: "Manage the relationship with government at every level"
// Ours, printed from the slots below, definition: "Manage the relationship with government at every level, so that government at every level and the business both keep getting what they stay for. The other side is stated by the relationship record and the party record. What the business gets from it is stated by the stakeholder profile record. What the business owes them is stated by the obligation record. Who speaks to them, and how often, is stated by the relationship record and the responsible executive decision. What has passed between them is stated by the meeting record and the interaction record. How it stands now is seen from relationship review, which activity 12.2.1.3 computes. It starts when a rule that affects the business is named by an obligation or a risk, an authority that affects the business is named by an obligation or a risk or a relationship's review falls due. It reads the obligation, risk, industry anatomy, stakeholder profile, people and advocacy position records. It is held to the delegation, decision rights and publication policy records. The external relationships agent performs it. It writes the relationship and meeting records. It records the responsible executive decision. It raises a request to record the obligation. It computes relationship review."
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

// APQC PCF 8.0, element 12869, name: "Assess relationships"
// APQC PCF 8.0, element 12869, definition: "Ascertaining how the business entity relates to all levels of government. Identify areas that needs further growth and resources to foster those relationships."
// Ours, printed from the slots below, name: "Make the assessment of the business's standing with each level of government"
// Ours, printed from the slots below, definition: "Make the assessment of the business's standing with each level of government, so that whether the business's standing with each level of government is good enough is known from evidence, and something is done about it. What is looked at is stated by the relationship record. It is held against the stakeholder profile record. The evidence is stated by the obligation record, the risk record and the industry anatomy record. What was found is stated by the relationship record. Who judges is stated by the activity assignments record. What is done about it is stated by the responsible executive decision. It starts when a rule that affects the business is named by an obligation or a risk, an authority that affects the business is named by an obligation or a risk or a relationship's review falls due. It reads the stakeholder profile, obligation, risk and industry anatomy records. It is held to the delegation, decision rights and publication policy records. The external relationships agent performs it. It writes the relationship record."
export const e12_2_1_1: Element = {
  id: "12.2.1.1", level: 4, parent: E12_2_1,
  pcf_id: 12869,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.48), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Relationship, words: "the business's standing with each level of government" }, {
    of: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    against: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Obligation }, { record: Risk }, { record: IndustryAnatomy }], TEMPLATE_DRAFT),
    found: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ decision: ResponsibleExecutiveDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Relationship, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StakeholderProfile, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 12870, name: "Appoint responsible executives"
// APQC PCF 8.0, element 12870, definition: "Assigning executive level resources to manage, grow, and drive relationships with government bodies."
// Ours, printed from the slots below, name: "Make the decision about who leads each government relationship"
// Ours, printed from the slots below, definition: "Make the decision about who leads each government relationship, so that the choice about who leads each government relationship is made once, by the one who may make it, for reasons that can be read later. The question is stated by the responsible executive decision. What could be chosen is stated by the people record. The options are judged by the delegation record. What is known about each option is stated by the people record and the relationship record. Who may decide is stated by the decision rights record. What follows from it is stated by the relationship record. It starts when a rule that affects the business is named by an obligation or a risk, an authority that affects the business is named by an obligation or a risk or a relationship's review falls due. It reads the relationship and people records. It is held to the decision rights and delegation records. The founder performs it. It writes the relationship record. It records the responsible executive decision."
export const e12_2_1_2: Element = {
  id: "12.2.1.2", level: 4, parent: E12_2_1,
  pcf_id: 12870,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Relationship, words: "who leads each government relationship" }, {
    question: proposed({ decision: ResponsibleExecutiveDecision }, TEMPLATE_DRAFT),
    options: proposed({ record: People }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Delegation }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: People }, { record: Relationship }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ResponsibleExecutiveDecision, type: "stored", place: "inside" },
    { record: Relationship, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E12_2_1 },
    { ref: Delegation, source: E12_2_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 12871, name: "Monitor relationships"
// APQC PCF 8.0, element 12871, definition: "Analyzing current relationships with government bodies and entities."
// Ours, printed from the slots below, name: "Watch the performance of each government relationship"
// Ours, printed from the slots below, definition: "Watch the performance of each government relationship, so that where each government relationship falls short is seen while there is still time to act. What was expected is stated by the stakeholder profile record. What happened is stated by the relationship record and the meeting record. How far apart the two are is relationship review, which activity 12.2.1.3 computes. Why they differ is stated by relationship review, which activity 12.2.1.3 computes. What is done about it is stated by the relationship record. It starts when the relationship record is written. It reads the relationship, meeting and stakeholder profile records. It is held to the delegation, decision rights and publication policy records. The external relationships agent performs it. It computes relationship review."
export const e12_2_1_3: Element = {
  id: "12.2.1.3", level: 4, parent: E12_2_1,
  pcf_id: 12871,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.64), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: Relationship, words: "each government relationship" }, {
    expected: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    happened: proposed([{ record: Relationship }, { record: Meeting }], TEMPLATE_DRAFT),
    gap: proposed({ computed: RelationshipReviewComputation, from: E12_2_1_3 }, TEMPLATE_DRAFT),
    causes: proposed({ computed: RelationshipReviewComputation, from: E12_2_1_3 }, TEMPLATE_DRAFT),
    answer: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RelationshipReview, type: "computed", place: "inside", by: RelationshipReviewComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: Meeting, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 12872, name: "Receive input from internal advisors"
// APQC PCF 8.0, element 12872, definition: "Garnering internal advice from an informal group in order to successfully maintain and advance relationships."
// Ours, printed from the slots below, name: "Gather the feedback on the government relationships that people inside the business advise on"
// Ours, printed from the slots below, definition: "Gather the feedback on the government relationships that people inside the business advise on, so that what people think of the government relationships that people inside the business advise on changes what the business does next. Who gave it is stated by the people record. What it is about is stated by the relationship record. What they said is stated by the interaction record. What it adds up to is stated by relationship review, which activity 12.2.1.3 computes. What was done with it is stated by the relationship record. It starts when a rule that affects the business is named by an obligation or a risk, an authority that affects the business is named by an obligation or a risk or a relationship's review falls due. It reads the relationship and people records. It is held to the delegation, decision rights and publication policy records. The external relationships agent performs it. It writes the relationship record."
export const e12_2_1_4: Element = {
  id: "12.2.1.4", level: 4, parent: E12_2_1,
  pcf_id: 12872,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.4), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: Relationship, words: "the government relationships that people inside the business advise on" }, {
    from: proposed({ record: People }, TEMPLATE_DRAFT),
    about: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    says: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    means: proposed({ computed: RelationshipReviewComputation, from: E12_2_1_3 }, TEMPLATE_DRAFT),
    answer: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Relationship, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 12873, name: "Receive input from external advisors"
// APQC PCF 8.0, element 12873, definition: "Garnering third party advice from an informal group in order to successfully maintain and advance relationships."
// Ours, printed from the slots below, name: "Gather the feedback on the government relationships that people outside the business advise on"
// Ours, printed from the slots below, definition: "Gather the feedback on the government relationships that people outside the business advise on, so that what people think of the government relationships that people outside the business advise on changes what the business does next. Who gave it is stated by the party record. What it is about is stated by the relationship record. What they said is stated by the interaction record. What it adds up to is stated by relationship review, which activity 12.2.1.3 computes. What was done with it is stated by the relationship record. It starts when a rule that affects the business is named by an obligation or a risk, an authority that affects the business is named by an obligation or a risk or a relationship's review falls due. It reads the relationship record. It is held to the delegation, decision rights and publication policy records. The external relationships agent performs it. It writes the relationship record."
export const e12_2_1_5: Element = {
  id: "12.2.1.5", level: 4, parent: E12_2_1,
  pcf_id: 12873,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.35), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: Relationship, words: "the government relationships that people outside the business advise on" }, {
    from: proposed({ record: Party }, TEMPLATE_DRAFT),
    about: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    says: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    means: proposed({ computed: RelationshipReviewComputation, from: E12_2_1_3 }, TEMPLATE_DRAFT),
    answer: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Relationship, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Relationship, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 12874, name: "Liaise with authorities"
// APQC PCF 8.0, element 12874, definition: "Meeting with government heads and representatives."
// Ours, printed from the slots below, name: "Hold each event for direct talks with a public authority"
// Ours, printed from the slots below, definition: "Hold each event for direct talks with a public authority, so that the people direct talks with a public authority needs settle in one sitting what they could not settle apart. What it is for is stated by the meeting record. Who must be there is stated by the meeting record and the delegation record. When and where is stated by the meeting record. What is gone through is stated by the meeting record and the advocacy position record. What came out of it is stated by the meeting record and a request to record the obligation that activity 12.2.1.6 raises. It starts when the relationship record is written. It reads the relationship, obligation and advocacy position records. It is held to the delegation and publication policy records. The founder performs it. It writes the meeting record. It raises a request to record the obligation."
export const e12_2_1_6: Element = {
  id: "12.2.1.6", level: 4, parent: E12_2_1,
  pcf_id: 12874,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("hold", TEMPLATE_DRAFT) },
  object: proposed(objectOf(EventTemplate, { of: Meeting, words: "direct talks with a public authority" }, {
    purpose: proposed({ record: Meeting }, TEMPLATE_DRAFT),
    people: proposed([{ record: Meeting }, { record: Delegation }], TEMPLATE_DRAFT),
    when: proposed({ record: Meeting }, TEMPLATE_DRAFT),
    agenda: proposed([{ record: Meeting }, { record: AdvocacyPosition }], TEMPLATE_DRAFT),
    outcome: proposed([{ record: Meeting }, { request: RecordTheObligationRequest, raised_by: E12_2_1_6 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Meeting, type: "stored", place: "inside" },
    { record: RecordTheObligationRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: AdvocacyPosition, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: Delegation, source: E12_2_1 },
    { ref: PublicationPolicy, source: E12_2_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
