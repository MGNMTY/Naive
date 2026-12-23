// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E12, E12_1 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { RelationshipTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Disclosure } from "../../../records/types/disclosure.record.ts";
import { FinancialStatement } from "../../../records/types/financial-statement.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Meeting } from "../../../records/types/meeting.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Party } from "../../../records/types/party.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Raise } from "../../../records/types/raise.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ApprovedLenderProfileControl = owed("approved-lender-profile", "control", "a rule the function views name, with no module yet", "approved lender profile");
const LenderPacketDocument = owed("lender-packet", "document-kind", "a document kind with no module yet", "lender packet");
const EngagementProgram = owed("engagement-program", "record-type", "the function views name it; its schema is not built");
const MeetingObligation = owed("meeting-obligation", "record-type", "the function views name it; its schema is not built");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const StakeholderAgreement = owed("stakeholder-agreement", "record-type", "the function views name it; its schema is not built");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const RecordTheDebtRaiseAndFacilityRequest = owed("record-the-debt-raise-and-facility", "request", "a request kind with no module yet", "record the debt raise and facility");
const ExternalRelationshipsAgent = owed("external-relationships-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const BudgetShowsFundingNeed = owed("budget-shows-funding-need", "trigger", "an event with no module yet", "a budget shows a funding need that debt could meet");
const GoalShowsFundingNeed = owed("goal-shows-funding-need", "trigger", "an event with no module yet", "a goal shows a funding need that debt could meet");
const LenderMessageRouted = owed("lender-message-routed", "trigger", "an event with no module yet", "a lender's message is routed to External relationships");
const LenderReportingDue = owed("lender-reporting-due", "trigger", "a schedule with no module yet", "a lender's reporting occurrence falls due");

// APQC PCF 8.0, element 11035, name: "Plan, build, and manage lender relations"
// APQC PCF 8.0, element 11035, definition: "Building and managing relations with bankers or lenders through strong products/services strategies that bankers would want to invest in. Foster a receptive environment for low rates of interest, easy access to loans, etc."
// Ours, printed from the slots below, name: "Build and keep the relationship with lenders"
// Ours, printed from the slots below, definition: "Build and keep the relationship with lenders, so that lenders and the business both keep getting what they stay for. The other side is stated by the relationship record and the party record. What the business gets from it is stated by the stakeholder profile record. What the business owes them is stated by the stakeholder agreement record and the meeting obligation record. Who speaks to them, and how often, is stated by the relationship record and the engagement program record. What has passed between them is stated by the meeting record and the disclosure record. How it stands now is seen from the relationship record. It starts when a goal shows a funding need that debt could meet, a budget shows a funding need that debt could meet, a lender's reporting occurrence falls due or a lender's message is routed to External relationships. It reads the stakeholder profile, goal, budget, money summary, financial statement, raise and stakeholder agreement records. It is held to the publication policy, decision rights and approved lender profile records. The external relationships agent performs it. It writes the relationship, meeting, meeting obligation, engagement program and disclosure records. It raises a request to record the debt raise and facility. It compiles lender packet."
export const e12_1_1: Element = {
  id: "12.1.1", level: 3, parent: E12_1,
  pcf_id: 11035,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.64), content: proposed("build and keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RelationshipTemplate, { of: Relationship, words: "lenders" }, {
    party: proposed([{ record: Relationship }, { record: Party }], TEMPLATE_DRAFT),
    gives: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    owed: proposed([{ record: StakeholderAgreement }, { record: MeetingObligation }], TEMPLATE_DRAFT),
    contact: proposed([{ record: Relationship }, { record: EngagementProgram }], TEMPLATE_DRAFT),
    history: proposed([{ record: Meeting }, { record: Disclosure }], TEMPLATE_DRAFT),
    health: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Relationship, type: "stored", place: "inside" },
    { record: Meeting, type: "stored", place: "inside" },
    { record: MeetingObligation, type: "stored", place: "inside" },
    { record: EngagementProgram, type: "stored", place: "inside" },
    { record: Disclosure, type: "stored", place: "inside" },
    { record: LenderPacketDocument, type: "compiled", place: "inside" },
    { record: RecordTheDebtRaiseAndFacilityRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: StakeholderProfile, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: FinancialStatement, place: "inside" },
    { record: Raise, place: "inside" },
    { record: StakeholderAgreement, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
    { ref: ApprovedLenderProfileControl, source: E12 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: GoalShowsFundingNeed },
    { kind: "event", ref: BudgetShowsFundingNeed },
    { kind: "schedule", ref: LenderReportingDue },
    { kind: "event", ref: LenderMessageRouted },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
