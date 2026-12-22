// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E12, E12_1, E12_1_3 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CommunicationTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Disclosure } from "../../../records/types/disclosure.record.ts";
import { FinancialStatement } from "../../../records/types/financial-statement.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Meeting } from "../../../records/types/meeting.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Ownership } from "../../../records/types/ownership.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Raise } from "../../../records/types/raise.record.ts";
import { StrategyBrief } from "../../../records/types/strategy-brief.record.ts";
import { Vision } from "../../../records/types/vision.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const InformationRightsInEachAgreementControl = owed("information-rights-in-each-agreement", "control", "a rule the function views name, with no module yet", "information rights in each agreement");
const BoardUpdateDocument = owed("board-update", "document-kind", "a document kind with no module yet", "board update");
const EngagementProgram = owed("engagement-program", "record-type", "the function views name it; its schema is not built");
const MeetingObligation = owed("meeting-obligation", "record-type", "the function views name it; its schema is not built");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const ShareholderList = owed("shareholder-list", "record-type", "the function views name it; its schema is not built");
const StakeholderAgreement = owed("stakeholder-agreement", "record-type", "the function views name it; its schema is not built");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const AnswerTheAsksRequest = owed("answer-the-asks", "request", "a request kind with no module yet", "answer the asks");
const ExternalRelationshipsAgent = owed("external-relationships-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const MeetingObligationOccurrenceDue = owed("meeting-obligation-occurrence-due", "trigger", "a schedule with no module yet", "an occurrence of a meeting obligation falls due, such as the monthly or quarterly update or the annual meeting");
const OwnershipHolderAdded = owed("ownership-holder-added", "trigger", "an event with no module yet", "the ownership record gains a holder");
const ShareholderQuestionRouted = owed("shareholder-question-routed", "trigger", "a request with no module yet", "a shareholder's question is routed to External relationships");

// APQC PCF 8.0, element 11037, name: "Communicate with shareholders"
// APQC PCF 8.0, element 11037, definition: "Practicing regular, transparent communication with shareholders through annual shareholders' meetings, quarterly earnings calls, shareholders letters, one-on-one emails or calls, etc."
// Ours, printed from the slots below, name: "Send the communication about the shareholders' investment"
// Ours, printed from the slots below, definition: "Send the communication about the shareholders' investment, so that the people the shareholders' investment matters to know what they need to know, in time to use it. Whom it is for is stated by the shareholder list record. What it says is stated by the board update record. In whose name it is sent is stated by the publication policy record. Where and when it reaches them is stated by the disclosure record and the meeting obligation record. What it changed is seen from the meeting record and a request to answer the asks that process 12.1.3 raises. It goes out only once approved by the publication policy record and the decision rights record. It starts when an occurrence of a meeting obligation falls due, such as the monthly or quarterly update or the annual meeting, a shareholder's question is routed to External relationships or the ownership record gains a holder. It reads the shareholder list, ownership, money summary, financial statement, goal, vision, strategy brief, raise, stakeholder agreement and stakeholder profile records. It is held to the publication policy, information rights in each agreement and decision rights records. The external relationships agent performs it. It writes the relationship, meeting obligation, meeting, engagement program and disclosure records. It raises a request to answer the asks. It compiles board update."
export const e12_1_3: Element = {
  id: "12.1.3", level: 3, parent: E12_1,
  pcf_id: 11037,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.52), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: Ownership, words: "the shareholders' investment" }, {
    audience: proposed({ record: ShareholderList }, TEMPLATE_DRAFT),
    message: proposed({ record: BoardUpdateDocument }, TEMPLATE_DRAFT),
    sender: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    channel: proposed([{ record: Disclosure }, { record: MeetingObligation }], TEMPLATE_DRAFT),
    effect: proposed([{ record: Meeting }, { request: AnswerTheAsksRequest, raised_by: E12_1_3 }], TEMPLATE_DRAFT),
    approved_by: proposed([{ record: PublicationPolicy }, { record: DecisionRights }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: BoardUpdateDocument, type: "compiled", place: "inside" },
    { record: Relationship, type: "stored", place: "inside" },
    { record: MeetingObligation, type: "stored", place: "inside" },
    { record: Meeting, type: "stored", place: "inside" },
    { record: EngagementProgram, type: "stored", place: "inside" },
    { record: Disclosure, type: "stored", place: "inside" },
    { record: AnswerTheAsksRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["compiled","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ShareholderList, place: "inside" },
    { record: Ownership, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: FinancialStatement, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Vision, place: "inside" },
    { record: StrategyBrief, place: "inside" },
    { record: Raise, place: "inside" },
    { record: StakeholderAgreement, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: InformationRightsInEachAgreementControl, source: E12 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: MeetingObligationOccurrenceDue },
    { kind: "request", ref: ShareholderQuestionRouted },
    { kind: "event", ref: OwnershipHolderAdded },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
