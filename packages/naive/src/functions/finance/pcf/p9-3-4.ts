// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E9, E9_1_1, E9_1_2, E9_1_5, E9_3, E9_3_2_8, E9_3_4, E9_7_4 } from "./handles.ts";
import { E13_6_6, E13_7_1, E13_7_2, E13_7_3, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { E12_1_3 } from "../../external-relationships/pcf/handles.ts";
import { E11_2_2 } from "../../risk-and-compliance/pcf/handles.ts";
import { E1_2_3, E1_2_7 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ReportTemplate } from "../../metamodel/head-nouns.ts";
import { BoardMeeting } from "../../../records/types/board-meeting.record.ts";
import { Board } from "../../../records/types/board.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { ElementOwners } from "../../../records/types/element-owners.record.ts";
import { ExchangeRate } from "../../../records/types/exchange-rate.record.ts";
import { Filing } from "../../../records/types/filing.record.ts";
import { FinancialStatement } from "../../../records/types/financial-statement.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { OrgUnit } from "../../../records/types/org-unit.record.ts";
import { Ownership } from "../../../records/types/ownership.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const TrialBalanceComputation = owed("trial-balance", "computation", "a computation with no module yet");
const AccountingPoliciesControl = owed("accounting-policies", "control", "a rule the function views name, with no module yet", "accounting policies");
const BoardFinancialPackDocument = owed("board-financial-pack", "document-kind", "a document kind with no module yet", "board financial pack");
const ManagementReportDocument = owed("management-report", "document-kind", "a document kind with no module yet", "management report");
const RegulatoryReportDocument = owed("regulatory-report", "document-kind", "a document kind with no module yet", "regulatory report");
const ShareholderReportDocument = owed("shareholder-report", "document-kind", "a document kind with no module yet", "shareholder report");
const CostVariance = owed("cost-variance", "record-type", "a derived record type with no module yet");
const TrialBalance = owed("trial-balance", "record-type", "a derived record type with no module yet");
const DeliverReportRequest = owed("deliver-report", "request", "a request kind with no module yet", "deliver a report");
const FileRequest = owed("file", "request", "a request kind with no module yet", "file a return or report");
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const PeriodEnded = owed("period-ended", "trigger", "a schedule with no module yet", "a period ends");

// APQC PCF 8.0, element 10750, name: "Perform financial reporting"
// APQC PCF 8.0, element 10750, definition: "Reporting on the organization's financial status to stakeholders. Include balance sheets, income statements, cash flow statements, and statements of shareholders' equity."
// Ours, printed from the slots below, name: "Issue the report on the business's financial health"
// Ours, printed from the slots below, definition: "Issue the report on the business's financial health, so that its readers know how the business's financial health stands, and can trust the figures without asking again. Who reads it is stated by the board record, the ownership record, the obligation record and the publication policy record. What they decide with it is stated by the board record. The period it covers is stated by the financial statement record. What it says is stated by the financial statement record. Its figures come from the journal entry record and trial balance, which activity 9.3.2.8 computes. When it is due is stated by the obligation record and the board meeting record. Who stands behind it is stated by the decision rights record. It starts when a period ends. It reads the journal entry, ledger account, trial balance, exchange rate, ownership, board, goal and obligation records. It is held to the publication policy and accounting policies records. The finance agent performs it. It writes the financial statement record. It raises a request to deliver a report and a request to file a return or report. It compiles management report, board financial pack, shareholder report and regulatory report."
export const e9_3_4: Element = {
  id: "9.3.4", level: 3, parent: E9_3,
  pcf_id: 10750,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("issue", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: FinancialStatement, words: "the business's financial health" }, {
    readers: proposed([{ record: Board }, { record: Ownership }, { record: Obligation }, { record: PublicationPolicy }], TEMPLATE_DRAFT),
    decides: proposed({ record: Board }, TEMPLATE_DRAFT),
    period: proposed({ record: FinancialStatement }, TEMPLATE_DRAFT),
    content: proposed({ record: FinancialStatement }, TEMPLATE_DRAFT),
    source: proposed([{ record: JournalEntry }, { computed: TrialBalanceComputation, from: E9_3_2_8 }], TEMPLATE_DRAFT),
    due: proposed([{ record: Obligation }, { record: BoardMeeting }], TEMPLATE_DRAFT),
    signed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: FinancialStatement, type: "stored", place: "inside" },
    { record: ManagementReportDocument, type: "compiled", place: "inside" },
    { record: BoardFinancialPackDocument, type: "compiled", place: "inside" },
    { record: ShareholderReportDocument, type: "compiled", place: "inside" },
    { record: RegulatoryReportDocument, type: "compiled", place: "inside" },
    { record: DeliverReportRequest, type: "stored", place: "inside" },
    { record: FileRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: TrialBalance, place: "inside" },
    { record: ExchangeRate, place: "inside" },
    { record: Ownership, place: "inside" },
    { record: Board, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: AccountingPoliciesControl, source: E9 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "schedule", ref: PeriodEnded }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_1_5,"kind":"input"},{"to":E12_1_3,"kind":"input"},{"to":E1_2_3,"kind":"input"},{"to":E9_1_1,"kind":"input"},{"to":E13_6_6,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E9_1_2,"kind":"input"},{"to":E11_2_2,"kind":"input"},{"to":E13_7_1,"kind":"input"},{"to":E9_7_4,"kind":"input"},{"to":E13_7_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10837, name: "Prepare business unit financial statements"
// APQC PCF 8.0, element 10837, definition: "Making reports of subsidiaries units to show profits generated from them. Prepare financial statements (balance sheets, income statements, cash flow statements and statements of shareholders' equity) for a single unit of a business."
// Ours, printed from the slots below, name: "Prepare the report on each unit's financial position"
// Ours, printed from the slots below, definition: "Prepare the report on each unit's financial position, so that its readers know how each unit's financial position stands, and can trust the figures without asking again. Who reads it is stated by nothing, because a statement does not say who reads it, and each report made from it does. What they decide with it is stated by nothing, because no record says what is decided with a statement for one unit. The period it covers is stated by the financial statement record. What it says is stated by the financial statement record. Its figures come from the journal entry record, the ledger account record and trial balance, which activity 9.3.2.8 computes. When it is due is stated by nothing, because no record says how soon after a period ends this is due. Who stands behind it is stated by the decision rights record. It starts when a period ends. It reads the journal entry, ledger account and trial balance records. It is held to the accounting policies record. The finance agent performs it. It writes the financial statement record."
export const e9_3_4_1: Element = {
  id: "9.3.4.1", level: 4, parent: E9_3_4,
  pcf_id: 10837,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ReportTemplate, { of: OrgUnit, words: "each unit's financial position" }, {
    readers: proposed({ none: "a statement does not say who reads it, and each report made from it does" }, TEMPLATE_DRAFT),
    decides: proposed({ none: "no record says what is decided with a statement for one unit" }, TEMPLATE_DRAFT),
    period: proposed({ record: FinancialStatement }, TEMPLATE_DRAFT),
    content: proposed({ record: FinancialStatement }, TEMPLATE_DRAFT),
    source: proposed([{ record: JournalEntry }, { record: LedgerAccount }, { computed: TrialBalanceComputation, from: E9_3_2_8 }], TEMPLATE_DRAFT),
    due: proposed({ none: "no record says how soon after a period ends this is due" }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FinancialStatement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: TrialBalance, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: AccountingPoliciesControl, source: E9_3_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10838, name: "Prepare consolidated financial statements"
// APQC PCF 8.0, element 10838, definition: "Making final accounts for all units of company together. Prepare combined financial statements of a parent company and its subsidiaries (i.e., separate legal entities controlled by a parent company) showing assets, liabilities, equity, income, expenses, and cash flows."
// Ours, printed from the slots below, name: "Prepare the report on the financial position of all units taken together"
// Ours, printed from the slots below, definition: "Prepare the report on the financial position of all units taken together, so that its readers know how the financial position of all units taken together stands, and can trust the figures without asking again. Who reads it is stated by nothing, because a statement does not say who reads it, and each report made from it does. What they decide with it is stated by nothing, because no record says what is decided with a statement for all units together. The period it covers is stated by the financial statement record. What it says is stated by the financial statement record. Its figures come from the journal entry record, trial balance, which activity 9.3.2.8 computes, the exchange rate record and the ownership record. When it is due is stated by nothing, because no record says how soon after a period ends this is due. Who stands behind it is stated by the decision rights record. It starts when a period ends. It reads the journal entry, ledger account, trial balance, exchange rate and ownership records. It is held to the accounting policies record. The finance agent performs it. It writes the financial statement record."
export const e9_3_4_2: Element = {
  id: "9.3.4.2", level: 4, parent: E9_3_4,
  pcf_id: 10838,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ReportTemplate, { of: FinancialStatement, words: "the financial position of all units taken together" }, {
    readers: proposed({ none: "a statement does not say who reads it, and each report made from it does" }, TEMPLATE_DRAFT),
    decides: proposed({ none: "no record says what is decided with a statement for all units together" }, TEMPLATE_DRAFT),
    period: proposed({ record: FinancialStatement }, TEMPLATE_DRAFT),
    content: proposed({ record: FinancialStatement }, TEMPLATE_DRAFT),
    source: proposed([{ record: JournalEntry }, { computed: TrialBalanceComputation, from: E9_3_2_8 }, { record: ExchangeRate }, { record: Ownership }], TEMPLATE_DRAFT),
    due: proposed({ none: "no record says how soon after a period ends this is due" }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FinancialStatement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: TrialBalance, place: "inside" },
    { record: ExchangeRate, place: "inside" },
    { record: Ownership, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: AccountingPoliciesControl, source: E9_3_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10839, name: "Perform business unit reporting/review management reports"
// APQC PCF 8.0, element 10839, definition: "Making reports for units/subsidiaries to help management in decision making. Prepare financial statements (balance sheets, income statements, cash flow statements, and statements of shareholders' equity) for a single unit of a business. Break down profits and losses by function/unit, clients, products, and region."
// Ours, printed from the slots below, name: "Prepare the report on each unit's progress against its goals"
// Ours, printed from the slots below, definition: "Prepare the report on each unit's progress against its goals, so that its readers know how each unit's progress against its goals stands, and can trust the figures without asking again. Who reads it is stated by the org unit record. What they decide with it is stated by nothing, because no record says what the head of a unit decides with it. The period it covers is stated by the management report record. What it says is stated by the management report record. Its figures come from the financial statement record, the journal entry record and the goal record. When it is due is stated by nothing, because no record says how soon after a period ends this is due. Who stands behind it is stated by the element owners record. It starts when the financial statement record is written. It reads the financial statement, journal entry, ledger account and goal records. It is held to the publication policy record. The finance agent performs it. It compiles management report."
export const e9_3_4_3: Element = {
  id: "9.3.4.3", level: 4, parent: E9_3_4,
  pcf_id: 10839,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("prepare", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: OrgUnit, words: "each unit's progress against its goals" }, {
    readers: proposed({ record: OrgUnit }, TEMPLATE_DRAFT),
    decides: proposed({ none: "no record says what the head of a unit decides with it" }, TEMPLATE_DRAFT),
    period: proposed({ record: ManagementReportDocument }, TEMPLATE_DRAFT),
    content: proposed({ record: ManagementReportDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: FinancialStatement }, { record: JournalEntry }, { record: Goal }], TEMPLATE_DRAFT),
    due: proposed({ none: "no record says how soon after a period ends this is due" }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: ElementOwners }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ManagementReportDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FinancialStatement, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E9_3_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to help management in decision making", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10840, name: "Perform consolidated reporting/review of cost management reports"
// APQC PCF 8.0, element 10840, definition: "Making reports for all units to help higher management in decision making. Prepare combined financial statements of a parent company and its all subsidiaries (separate legal entities controlled by a parent company) showing assets, liabilities, equity, income, expenses and cash flows, and also going through periodic reports which shows the actual and estimated costs and their variances."
// Ours, printed from the slots below, name: "Prepare the report on the whole business's cost and progress against its goals"
// Ours, printed from the slots below, definition: "Prepare the report on the whole business's cost and progress against its goals, so that its readers know how the whole business's cost and progress against its goals stands, and can trust the figures without asking again. Who reads it is stated by the people record. What they decide with it is stated by nothing, because no record says what the leaders decide with it. The period it covers is stated by the management report record. What it says is stated by the management report record. Its figures come from the financial statement record, the journal entry record and the goal record. When it is due is stated by nothing, because no record says how soon after a period ends this is due. Who stands behind it is stated by the element owners record. It starts when the financial statement record is written. It reads the financial statement, journal entry, ledger account and goal records. It is held to the publication policy record. The finance agent performs it. It compiles management report."
export const e9_3_4_4: Element = {
  id: "9.3.4.4", level: 4, parent: E9_3_4,
  pcf_id: 10840,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("prepare", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: CostVariance, words: "the whole business's cost and progress against its goals" }, {
    readers: proposed({ record: People }, TEMPLATE_DRAFT),
    decides: proposed({ none: "no record says what the leaders decide with it" }, TEMPLATE_DRAFT),
    period: proposed({ record: ManagementReportDocument }, TEMPLATE_DRAFT),
    content: proposed({ record: ManagementReportDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: FinancialStatement }, { record: JournalEntry }, { record: Goal }], TEMPLATE_DRAFT),
    due: proposed({ none: "no record says how soon after a period ends this is due" }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: ElementOwners }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ManagementReportDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FinancialStatement, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E9_3_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to help higher management in decision making", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10841, name: "Prepare statements for board review"
// APQC PCF 8.0, element 10841, definition: "Preparing a draft of financial statements for the board to review before they are sent to the auditor."
// Ours, printed from the slots below, name: "Prepare the report on the financial picture the board will review"
// Ours, printed from the slots below, definition: "Prepare the report on the financial picture the board will review, so that its readers know how the financial picture the board will review stands, and can trust the figures without asking again. Who reads it is stated by the board record. What they decide with it is stated by the board record. The period it covers is stated by the board financial pack record. What it says is stated by the board financial pack record. Its figures come from the financial statement record and the goal record. When it is due is stated by the board meeting record. Who stands behind it is stated by the publication policy record. It starts when the financial statement record is written. It reads the financial statement, board and goal records. It is held to the publication policy record. The finance agent performs it. It compiles board financial pack."
export const e9_3_4_5: Element = {
  id: "9.3.4.5", level: 4, parent: E9_3_4,
  pcf_id: 10841,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ReportTemplate, { of: Board, words: "the financial picture the board will review" }, {
    readers: proposed({ record: Board }, TEMPLATE_DRAFT),
    decides: proposed({ record: Board }, TEMPLATE_DRAFT),
    period: proposed({ record: BoardFinancialPackDocument }, TEMPLATE_DRAFT),
    content: proposed({ record: BoardFinancialPackDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: FinancialStatement }, { record: Goal }], TEMPLATE_DRAFT),
    due: proposed({ record: BoardMeeting }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BoardFinancialPackDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FinancialStatement, place: "inside" },
    { record: Board, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E9_3_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("for the board to review", DEFINITION_CUE, 0.9, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10842, name: "Produce quarterly/annual filings and shareholder reports"
// APQC PCF 8.0, element 10842, definition: "Making and presenting financial reports to stakeholders. Create annual and quarterly financial statements for reporting purposes. Prepare shareholder reports with details of the profit-and-loss account, balance sheet, and past year's business activities."
// Ours, printed from the slots below, name: "Produce the report on the past quarter or year for shareholders and public filing"
// Ours, printed from the slots below, definition: "Produce the report on the past quarter or year for shareholders and public filing, so that its readers know how the past quarter or year for shareholders and public filing stands, and can trust the figures without asking again. Who reads it is stated by the ownership record and the obligation record. What they decide with it is stated by nothing, because no record says what shareholders decide with it. The period it covers is stated by the shareholder report record. What it says is stated by the shareholder report record and the regulatory report record. Its figures come from the financial statement record and the ownership record. When it is due is stated by the obligation record. Who stands behind it is stated by the publication policy record and the filing record. It starts when the financial statement record is written. It reads the financial statement, ownership and obligation records. It is held to the publication policy record. The finance agent performs it. It raises a request to deliver a report and a request to file a return or report. It compiles shareholder report and regulatory report."
export const e9_3_4_6: Element = {
  id: "9.3.4.6", level: 4, parent: E9_3_4,
  pcf_id: 10842,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("produce", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ReportTemplate, { of: Ownership, words: "the past quarter or year for shareholders and public filing" }, {
    readers: proposed([{ record: Ownership }, { record: Obligation }], TEMPLATE_DRAFT),
    decides: proposed({ none: "no record says what shareholders decide with it" }, TEMPLATE_DRAFT),
    period: proposed({ record: ShareholderReportDocument }, TEMPLATE_DRAFT),
    content: proposed([{ record: ShareholderReportDocument }, { record: RegulatoryReportDocument }], TEMPLATE_DRAFT),
    source: proposed([{ record: FinancialStatement }, { record: Ownership }], TEMPLATE_DRAFT),
    due: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    signed_by: proposed([{ record: PublicationPolicy }, { record: Filing }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ShareholderReportDocument, type: "compiled", place: "inside" },
    { record: RegulatoryReportDocument, type: "compiled", place: "inside" },
    { record: DeliverReportRequest, type: "stored", place: "inside" },
    { record: FileRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["compiled","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FinancialStatement, place: "inside" },
    { record: Ownership, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E9_3_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10843, name: "Produce regulatory reports"
// APQC PCF 8.0, element 10843, definition: "Reporting raw or summary data for final accounts following rules and regulations."
// Ours, printed from the slots below, name: "Produce the report on each financial fact a regulator requires"
// Ours, printed from the slots below, definition: "Produce the report on each financial fact a regulator requires, so that its readers know how each financial fact a regulator requires stands, and can trust the figures without asking again. Who reads it is stated by the obligation record. What they decide with it is stated by nothing, because no record says what a regulator decides with it. The period it covers is stated by the regulatory report record. What it says is stated by the regulatory report record. Its figures come from the financial statement record. When it is due is stated by the obligation record. Who stands behind it is stated by the filing record. It starts when the financial statement record is written. It reads the financial statement and obligation records. It is held to the publication policy record. The finance agent performs it. It raises a request to file a return or report. It compiles regulatory report."
export const e9_3_4_7: Element = {
  id: "9.3.4.7", level: 4, parent: E9_3_4,
  pcf_id: 10843,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("produce", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ReportTemplate, { of: Obligation, words: "each financial fact a regulator requires" }, {
    readers: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    decides: proposed({ none: "no record says what a regulator decides with it" }, TEMPLATE_DRAFT),
    period: proposed({ record: RegulatoryReportDocument }, TEMPLATE_DRAFT),
    content: proposed({ record: RegulatoryReportDocument }, TEMPLATE_DRAFT),
    source: proposed({ record: FinancialStatement }, TEMPLATE_DRAFT),
    due: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: Filing }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: RegulatoryReportDocument, type: "compiled", place: "inside" },
    { record: FileRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["compiled","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FinancialStatement, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E9_3_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 14074, name: "Perform legal and management consolidation"
// APQC PCF 8.0, element 14074, definition: "Carrying out activities associated with legal and management consolidation. Legal consolidation can include currency conversion, balance carry forward, and consolidation of journal entries. Management consolidation can include reporting on financials on a reporting cycle basis to gauge the performance of the organization."
// Ours, printed from the slots below, name: "Combine the report on the group by legal company and by managed unit"
// Ours, printed from the slots below, definition: "Combine the report on the group by legal company and by managed unit, so that its readers know how the group by legal company and by managed unit stands, and can trust the figures without asking again. Who reads it is stated by nothing, because a statement does not say who reads it, and each report made from it does. What they decide with it is stated by nothing, because no record says what is decided with the combined statements. The period it covers is stated by the financial statement record. What it says is stated by the financial statement record. Its figures come from the journal entry record, trial balance, which activity 9.3.2.8 computes, the exchange rate record and the ownership record. When it is due is stated by nothing, because no record says how soon after a period ends this is due. Who stands behind it is stated by the decision rights record. It starts when a period ends. It reads the journal entry, ledger account, trial balance, exchange rate and ownership records. It is held to the accounting policies record. The finance agent performs it. It writes the financial statement record."
export const e9_3_4_8: Element = {
  id: "9.3.4.8", level: 4, parent: E9_3_4,
  pcf_id: 14074,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("combine", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: FinancialStatement, words: "the group by legal company and by managed unit" }, {
    readers: proposed({ none: "a statement does not say who reads it, and each report made from it does" }, TEMPLATE_DRAFT),
    decides: proposed({ none: "no record says what is decided with the combined statements" }, TEMPLATE_DRAFT),
    period: proposed({ record: FinancialStatement }, TEMPLATE_DRAFT),
    content: proposed({ record: FinancialStatement }, TEMPLATE_DRAFT),
    source: proposed([{ record: JournalEntry }, { computed: TrialBalanceComputation, from: E9_3_2_8 }, { record: ExchangeRate }, { record: Ownership }], TEMPLATE_DRAFT),
    due: proposed({ none: "no record says how soon after a period ends this is due" }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FinancialStatement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: TrialBalance, place: "inside" },
    { record: ExchangeRate, place: "inside" },
    { record: Ownership, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: AccountingPoliciesControl, source: E9_3_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
