// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E12_1_3, E12_3, E12_5_4, E12_5_5 } from "./handles.ts";
import { E13_1_4, E13_6_6, E13_7_3 } from "../../capabilities/pcf/handles.ts";
import { E9_1_1, E9_1_5 } from "../../finance/pcf/handles.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ReportTemplate } from "../../metamodel/head-nouns.ts";
import { Board } from "../../../records/types/board.record.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Disclosure } from "../../../records/types/disclosure.record.ts";
import { FinancialStatement } from "../../../records/types/financial-statement.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Ownership } from "../../../records/types/ownership.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const FinancialResultsReportDocument = owed("financial-results-report", "document-kind", "a document kind with no module yet", "financial results report");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const ThePeriodsStatementsRequest = owed("the-periods-statements", "request", "a request kind with no module yet", "period's statements");
const ExternalRelationshipsAgent = owed("external-relationships-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const BoardMeetingDue = owed("board-meeting-due", "trigger", "a schedule with no module yet", "a board meeting falls due");
const FinancialResultsReleaseDue = owed("financial-results-release-due", "trigger", "a schedule with no module yet", "a release of the financial results falls due");
const PeriodStatementsClosed = owed("period-statements-closed", "trigger", "an event with no module yet", "Finance closes a period's statements");

// APQC PCF 8.0, element 11042, name: "Report financial results"
// APQC PCF 8.0, element 11042, definition: "Reporting financial results to management, and releasing results to the public. Report financial statements, including the income statement, balance sheet, and statement of cash flows."
// Ours, printed from the slots below, name: "Send the report on the financial result shown to the board and the public"
// Ours, printed from the slots below, definition: "Send the report on the financial result shown to the board and the public, so that its readers know how the financial result shown to the board and the public stands, and can trust the figures without asking again. Who reads it is stated by the board record and the disclosure record. What they decide with it is stated by the board record. The period it covers is stated by the financial statement record. What it says is stated by the financial results report record. Its figures come from the financial statement record, the money summary record and the budget record. When it is due is stated by the board record. Who stands behind it is stated by the disclosure record. It starts when Finance closes a period's statements, a board meeting falls due or a release of the financial results falls due. It reads the financial statement, money summary, budget, goal, board and ownership records. It is held to the publication policy and decision rights records. The external relationships agent performs it. It writes the relationship and disclosure records. It raises a period's statements request. It compiles financial results report."
export const e12_3_1: Element = {
  id: "12.3.1", level: 3, parent: E12_3,
  pcf_id: 11042,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: FinancialStatement, words: "the financial result shown to the board and the public" }, {
    readers: proposed([{ record: Board }, { record: Disclosure }], TEMPLATE_DRAFT),
    decides: proposed({ record: Board }, TEMPLATE_DRAFT),
    period: proposed({ record: FinancialStatement }, TEMPLATE_DRAFT),
    content: proposed({ record: FinancialResultsReportDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: FinancialStatement }, { record: MoneySummary }, { record: Budget }], TEMPLATE_DRAFT),
    due: proposed({ record: Board }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: Disclosure }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_1_5,"kind":"input"},{"to":E12_1_3,"kind":"input"},{"to":E12_5_4,"kind":"input"},{"to":E12_5_5,"kind":"input"},{"to":E13_6_6,"kind":"input"},{"to":E9_1_1,"kind":"input"},{"to":E13_1_4,"kind":"input"},{"to":E13_7_3,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};
