// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E12, E12_1 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { InformationRightsInEachAgreementControl } from "../../metamodel/owed-controls.ts";
import { BoardUpdateDocument } from "../../metamodel/owed-documents.ts";
import { EngagementProgram, MeetingObligation, Relationship, ShareholderList, StakeholderAgreement, StakeholderProfile } from "../../metamodel/owed-records.ts";
import { AnswerTheAsksRequest } from "../../metamodel/owed-requests.ts";
import { ExternalRelationshipsAgent } from "../../metamodel/owed-roles.ts";
import { MeetingObligationOccurrenceDue, OwnershipHolderAdded, ShareholderQuestionRouted } from "../../metamodel/owed-triggers.ts";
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

// APQC PCF 8.0, element 11037, name: "Communicate with shareholders"
// APQC PCF 8.0, element 11037, definition: "Practicing regular, transparent communication with shareholders through annual shareholders' meetings, quarterly earnings calls, shareholders letters, one-on-one emails or calls, etc."
export const e12_1_3: Element = {
  id: "12.1.3", level: 3, parent: E12_1,
  pcf_id: 11037,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.52), content: proposed("communicate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
