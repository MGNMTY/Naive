import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_6_6, E13_7_1, E13_7_2, E13_7_3, E13_8_6 } from "../../../capabilities/handles.ts";
import { E12_1_3 } from "../../../external-relationships/handles.ts";
import { E9, E9_1_1, E9_1_2, E9_1_5, E9_3, E9_3_2_8, E9_7_4 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ReportTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E11_2_2 } from "../../../risk-and-compliance/handles.ts";
import { AccountingPoliciesControl, BoardFinancialPackDocument, FinanceAgent, ManagementReportDocument, PeriodEnded, RegulatoryReportDocument, ShareholderReportDocument, TrialBalance, TrialBalanceComputation } from "../../../shared/owed.ts";
import { E1_2_3, E1_2_7 } from "../../../strategy/handles.ts";
import { BoardMeeting } from "../../../../records/types/board-meeting.record.ts";
import { Board } from "../../../../records/types/board.record.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { ExchangeRate } from "../../../../records/types/exchange-rate.record.ts";
import { FinancialStatement } from "../../../../records/types/financial-statement.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { GroupCompany } from "../../../../records/types/group-company.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../records/types/ledger-account.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Ownership } from "../../../../records/types/ownership.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { TaxRegistration } from "../../../../records/types/tax-registration.record.ts";
import { VarianceExplanation } from "../../../../records/types/variance-explanation.record.ts";

// APQC PCF 8.0, element 10750, name: "Perform financial reporting"
// APQC PCF 8.0, element 10750, definition: "Reporting on the organization's financial status to stakeholders. Include balance sheets, income statements, cash flow statements, and statements of shareholders' equity."
// Ours, printed from the slots below, name: "Issue the report on the business's financial health"
// Ours, printed from the slots below, definition: "Issue the report on the business's financial health, so that its readers know how the business's financial health stands, and can trust the figures without asking again. Who reads it is stated by the board record, the ownership record, the obligation record and the publication policy record. What they decide with it is stated by the board record. The period it covers is stated by the financial statement record. What it says is stated by the financial statement record. Its figures come from the journal entry record and trial balance, which activity 9.3.2.8 computes. When it is due is stated by the obligation record and the board meeting record. Who stands behind it is stated by the decision rights record. It starts when a period ends. It reads the journal entry, ledger account, trial balance, exchange rate, ownership, board, goal, obligation, budget, forecast, policy, board meeting, risk and tax registration records. It is held to the publication policy and accounting policies records. The finance agent performs it. It writes the financial statement, request, variance explanation and group company records. It compiles management report, board financial pack, shareholder report and regulatory report."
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
    { record: Request, type: "stored", place: "inside" },
    { record: VarianceExplanation, type: "stored", place: "inside" },
    { record: GroupCompany, type: "stored", place: "inside" },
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
    { record: Budget, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: Policy, place: "inside" },
    { record: BoardMeeting, place: "inside" },
    { record: Risk, place: "inside" },
    { record: TaxRegistration, place: "inside" },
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
