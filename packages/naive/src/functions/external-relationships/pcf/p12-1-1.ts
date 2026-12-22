// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E12, E12_1 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { ApprovedLenderProfileControl } from "../../metamodel/owed-controls.ts";
import { LenderPacketDocument } from "../../metamodel/owed-documents.ts";
import { EngagementProgram, MeetingObligation, Relationship, StakeholderAgreement, StakeholderProfile } from "../../metamodel/owed-records.ts";
import { RecordTheDebtRaiseAndFacilityRequest } from "../../metamodel/owed-requests.ts";
import { ExternalRelationshipsAgent } from "../../metamodel/owed-roles.ts";
import { BudgetShowsFundingNeed, GoalShowsFundingNeed, LenderMessageRouted, LenderReportingDue } from "../../metamodel/owed-triggers.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Disclosure } from "../../../records/types/disclosure.record.ts";
import { FinancialStatement } from "../../../records/types/financial-statement.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Meeting } from "../../../records/types/meeting.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Raise } from "../../../records/types/raise.record.ts";

// APQC PCF 8.0, element 11035, name: "Plan, build, and manage lender relations"
// APQC PCF 8.0, element 11035, definition: "Building and managing relations with bankers or lenders through strong products/services strategies that bankers would want to invest in. Foster a receptive environment for low rates of interest, easy access to loans, etc."
export const e12_1_1: Element = {
  id: "12.1.1", level: 3, parent: E12_1,
  pcf_id: 11035,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.64), content: proposed("build", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
