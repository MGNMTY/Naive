import { BUSINESS } from "../../../../core/element-id.ts";
import { E12_2 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { RelationshipTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { AuditEvidenceRequest, AuditInquiryResponseDocument, ExternalRelationshipsAgent, StakeholderProfile } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { Audit } from "../../../../records/types/audit.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Disclosure } from "../../../../records/types/disclosure.record.ts";
import { EngagementProgram } from "../../../../records/types/engagement-program.record.ts";
import { Filing } from "../../../../records/types/filing.record.ts";
import { Meeting } from "../../../../records/types/meeting.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Party } from "../../../../records/types/party.record.ts";
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const AgencyNamed = owed("agency-named", "trigger", "an event with no module yet", "an agency the business must deal with is named");
const AuditInquiryRouted = owed("audit-inquiry-routed", "trigger", "a request with no module yet", "an audit inquiry is routed to External relationships");
const AgencyMeetingDue = owed("agency-meeting-due", "trigger", "a schedule with no module yet", "a meeting with an agency falls due");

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
