// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E12_1_3, E12_3, E12_5_4, E12_5_5 } from "./handles.ts";
import { E13_1_4, E13_6_6, E13_7_3 } from "../../capabilities/pcf/handles.ts";
import { E9_1_1, E9_1_5 } from "../../finance/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { FinancialResultsReportDocument } from "../../metamodel/owed-documents.ts";
import { Relationship } from "../../metamodel/owed-records.ts";
import { ThePeriodsStatementsRequest } from "../../metamodel/owed-requests.ts";
import { ExternalRelationshipsAgent } from "../../metamodel/owed-roles.ts";
import { BoardMeetingDue, FinancialResultsReleaseDue, PeriodStatementsClosed } from "../../metamodel/owed-triggers.ts";
import { Board } from "../../../records/types/board.record.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Disclosure } from "../../../records/types/disclosure.record.ts";
import { FinancialStatement } from "../../../records/types/financial-statement.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Ownership } from "../../../records/types/ownership.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";

// APQC PCF 8.0, element 11042, name: "Report financial results"
// APQC PCF 8.0, element 11042, definition: "Reporting financial results to management, and releasing results to the public. Report financial statements, including the income statement, balance sheet, and statement of cash flows."
export const e12_3_1: Element = {
  id: "12.3.1", level: 3, parent: E12_3,
  pcf_id: 11042,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("report", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: FinancialResultsReportDocument, type: "compiled", place: "inside" },
    { record: Relationship, type: "stored", place: "inside" },
    { record: Disclosure, type: "stored", place: "inside" },
    { record: ThePeriodsStatementsRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["compiled","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: FinancialStatement, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Board, place: "inside" },
    { record: Ownership, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: PeriodStatementsClosed },
    { kind: "schedule", ref: BoardMeetingDue },
    { kind: "schedule", ref: FinancialResultsReleaseDue },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E9_1_5,"kind":"input"},{"to":E12_1_3,"kind":"input"},{"to":E12_5_4,"kind":"input"},{"to":E12_5_5,"kind":"input"},{"to":E13_6_6,"kind":"input"},{"to":E9_1_1,"kind":"input"},{"to":E13_1_4,"kind":"input"},{"to":E13_7_3,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};
