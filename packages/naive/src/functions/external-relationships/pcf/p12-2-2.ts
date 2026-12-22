// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E12_2, E12_2_2 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { EventTemplate, InformationTemplate, RelationshipTemplate, RequestTemplate } from "../../metamodel/head-nouns.ts";
import { AuditFinding } from "../../../records/types/audit-finding.record.ts";
import { Audit } from "../../../records/types/audit.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Disclosure } from "../../../records/types/disclosure.record.ts";
import { Filing } from "../../../records/types/filing.record.ts";
import { Meeting } from "../../../records/types/meeting.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Party } from "../../../records/types/party.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const AuditInquiryResponseDocument = owed("audit-inquiry-response", "document-kind", "a document kind with no module yet", "audit inquiry response");
const EngagementProgram = owed("engagement-program", "record-type", "the function views name it; its schema is not built");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const AuditEvidenceRequest = owed("audit-evidence", "request", "a request kind with no module yet", "audit evidence");
const ExternalRelationshipsAgent = owed("external-relationships-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const AgencyMeetingDue = owed("agency-meeting-due", "trigger", "a schedule with no module yet", "a meeting with an agency falls due");
const AgencyNamed = owed("agency-named", "trigger", "an event with no module yet", "an agency the business must deal with is named");
const AuditInquiryRouted = owed("audit-inquiry-routed", "trigger", "a request with no module yet", "an audit inquiry is routed to External relationships");

// APQC PCF 8.0, element 11039, name: "Manage relations with quasi-government bodies"
// APQC PCF 8.0, element 11039, definition: "Managing relations with quasi-governmental organizations, corporations, businesses, or any other agency that is treated by national laws and principles to be under the supervision of the government but also distinct and self-directed from the government."
// Ours, printed from the slots below, name: "Manage the relationship with agencies that government oversees but does not run"
// Ours, printed from the slots below, definition: "Manage the relationship with agencies that government oversees but does not run, so that agencies that government oversees but does not run and the business both keep getting what they stay for. The other side is stated by the relationship record and the party record. What the business gets from it is stated by the stakeholder profile record. What the business owes them is stated by the obligation record. Who speaks to them, and how often, is stated by the relationship record and the engagement program record. What has passed between them is stated by the meeting record and the disclosure record. How it stands now is seen from the relationship record. It starts when an agency the business must deal with is named, an audit inquiry is routed to External relationships or a meeting with an agency falls due. It reads the obligation, audit, audit finding, filing and stakeholder profile records. It is held to the publication policy and decision rights records. The external relationships agent performs it. It writes the relationship, meeting, engagement program and disclosure records. It raises an audit evidence request. It compiles audit inquiry response."
export const e12_2_2: Element = {
  id: "12.2.2", level: 3, parent: E12_2,
  pcf_id: 11039,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RelationshipTemplate, { of: Relationship, words: "agencies that government oversees but does not run" }, {
    party: proposed([{ record: Relationship }, { record: Party }], TEMPLATE_DRAFT),
    gives: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    owed: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    contact: proposed([{ record: Relationship }, { record: EngagementProgram }], TEMPLATE_DRAFT),
    history: proposed([{ record: Meeting }, { record: Disclosure }], TEMPLATE_DRAFT),
    health: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Relationship, type: "stored", place: "inside" },
    { record: Meeting, type: "stored", place: "inside" },
    { record: EngagementProgram, type: "stored", place: "inside" },
    { record: Disclosure, type: "stored", place: "inside" },
    { record: AuditInquiryResponseDocument, type: "compiled", place: "inside" },
    { record: AuditEvidenceRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Audit, place: "inside" },
    { record: AuditFinding, place: "inside" },
    { record: Filing, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: AgencyNamed },
    { kind: "request", ref: AuditInquiryRouted },
    { kind: "schedule", ref: AgencyMeetingDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 12875, name: "Establish relationships with agencies"
// APQC PCF 8.0, element 12875, definition: "Engaging government, regulatory, or industry agencies to establish relationships. Analyze steps and requirements necessary for inclusion, if needed."
// Ours, printed from the slots below, name: "Start the relationship with an agency the business has not dealt with before"
// Ours, printed from the slots below, definition: "Start the relationship with an agency the business has not dealt with before, so that an agency the business has not dealt with before and the business both keep getting what they stay for. The other side is stated by the relationship record and the party record. What the business gets from it is stated by the stakeholder profile record. What the business owes them is stated by the relationship record and the obligation record. Who speaks to them, and how often, is stated by the relationship record. What has passed between them is stated by nothing, because the two have not dealt with each other yet. How it stands now is seen from the relationship record. It starts when an agency the business must deal with is named, an audit inquiry is routed to External relationships or a meeting with an agency falls due. It reads the stakeholder profile and obligation records. It is held to the publication policy and decision rights records. The external relationships agent performs it. It writes the relationship record."
export const e12_2_2_1: Element = {
  id: "12.2.2.1", level: 4, parent: E12_2_2,
  pcf_id: 12875,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("start", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RelationshipTemplate, { of: Relationship, words: "an agency the business has not dealt with before" }, {
    party: proposed([{ record: Relationship }, { record: Party }], TEMPLATE_DRAFT),
    gives: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    owed: proposed([{ record: Relationship }, { record: Obligation }], TEMPLATE_DRAFT),
    contact: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    history: proposed({ none: "the two have not dealt with each other yet" }, TEMPLATE_DRAFT),
    health: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Relationship, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StakeholderProfile, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 12876, name: "Respond to audit inquiries"
// APQC PCF 8.0, element 12876, definition: "Cooperating with auditors regarding potential or ongoing inquiries."
// Ours, printed from the slots below, name: "Answer each request for proof in an audit inquiry"
// Ours, printed from the slots below, definition: "Answer each request for proof in an audit inquiry, so that whoever asks for proof in an audit inquiry gets a fair answer in time. Who asks is stated by the audit record. What is asked is stated by the audit record and the audit finding record. What entitles them to it is stated by the obligation record. Who may answer it is stated by the decision rights record. By when it is answered is stated by the audit finding record. The answer, and why, is stated by the audit inquiry response record and the disclosure record. It starts when an agency the business must deal with is named, an audit inquiry is routed to External relationships or a meeting with an agency falls due. It reads the audit, audit finding, filing and obligation records. It is held to the publication policy and decision rights records. The external relationships agent performs it. It writes the disclosure record. It raises an audit evidence request. It compiles audit inquiry response."
export const e12_2_2_2: Element = {
  id: "12.2.2.2", level: 4, parent: E12_2_2,
  pcf_id: 12876,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("answer", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: Audit, words: "proof in an audit inquiry" }, {
    asker: proposed({ record: Audit }, TEMPLATE_DRAFT),
    asked: proposed([{ record: Audit }, { record: AuditFinding }], TEMPLATE_DRAFT),
    entitled: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ record: AuditFinding }, TEMPLATE_DRAFT),
    answer: proposed([{ record: AuditInquiryResponseDocument }, { record: Disclosure }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: AuditInquiryResponseDocument, type: "compiled", place: "inside" },
    { record: Disclosure, type: "stored", place: "inside" },
    { record: AuditEvidenceRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["compiled","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Audit, place: "inside" },
    { record: AuditFinding, place: "inside" },
    { record: Filing, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PublicationPolicy, source: E12_2_2 },
    { ref: DecisionRights, source: E12_2_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 12877, name: "Maintain documentation of contacts"
// APQC PCF 8.0, element 12877, definition: "Keeping a repository of documents that contain information about the network of partners, prospects and customers. Keep records up-to-date with routine reviews and modify as needed."
// Ours, printed from the slots below, name: "Keep the information about the people the business deals with at each agency"
// Ours, printed from the slots below, definition: "Keep the information about the people the business deals with at each agency, so that anyone who may see it can rely on what is on record about the people the business deals with at each agency. What it says is stated by the relationship record and the party record. Where it comes from is stated by the meeting record. What it is used for is stated by the meeting record and the engagement program record. That it is right is shown by nothing, because no record shows when a contact was last checked. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because no record says how long a contact is kept. It starts when an agency the business must deal with is named, an audit inquiry is routed to External relationships or a meeting with an agency falls due. It reads the relationship and meeting records. It is held to the publication policy and decision rights records. The external relationships agent performs it. It writes the relationship record."
export const e12_2_2_3: Element = {
  id: "12.2.2.3", level: 4, parent: E12_2_2,
  pcf_id: 12877,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Relationship, words: "the people the business deals with at each agency" }, {
    holds: proposed([{ record: Relationship }, { record: Party }], TEMPLATE_DRAFT),
    source: proposed({ record: Meeting }, TEMPLATE_DRAFT),
    used_for: proposed([{ record: Meeting }, { record: EngagementProgram }], TEMPLATE_DRAFT),
    correct: proposed({ none: "no record shows when a contact was last checked" }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long a contact is kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Relationship, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: Meeting, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 12878, name: "Plan and manage meetings"
// APQC PCF 8.0, element 12878, definition: "Ensuring regular interaction between business entity and quasi-government bodies in order to maintain established relationships. Collect and record meeting data for further analysis and use."
// Ours, printed from the slots below, name: "Plan and hold each event for regular contact with an agency"
// Ours, printed from the slots below, definition: "Plan and hold each event for regular contact with an agency, so that the people regular contact with an agency needs settle in one sitting what they could not settle apart. What it is for is stated by the meeting record. Who must be there is stated by the meeting record and the relationship record. When and where is stated by the engagement program record and the meeting record. What is gone through is stated by the meeting record. What came out of it is stated by the meeting record. It starts when the relationship record is written. It reads the relationship record. It is held to the publication policy and decision rights records. The external relationships agent performs it. It writes the meeting and engagement program records."
export const e12_2_2_4: Element = {
  id: "12.2.2.4", level: 4, parent: E12_2_2,
  pcf_id: 12878,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("plan and hold", TEMPLATE_DRAFT) },
  object: proposed(objectOf(EventTemplate, { of: Meeting, words: "regular contact with an agency" }, {
    purpose: proposed({ record: Meeting }, TEMPLATE_DRAFT),
    people: proposed([{ record: Meeting }, { record: Relationship }], TEMPLATE_DRAFT),
    when: proposed([{ record: EngagementProgram }, { record: Meeting }], TEMPLATE_DRAFT),
    agenda: proposed({ record: Meeting }, TEMPLATE_DRAFT),
    outcome: proposed({ record: Meeting }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Meeting, type: "stored", place: "inside" },
    { record: EngagementProgram, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Relationship, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("maintain established relationships", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
