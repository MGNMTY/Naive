import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_7_3, E13_8_10, E13_8_6 } from "../../../capabilities/handles.ts";
import { E9, E9_1_1, E9_1_2, E9_3_2, E9_3_4, E9_7, E9_7_2_1 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { FinancialPosition } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { FinanceAgent, IntakeFinished, MoneySummaryComputation, Payables, Receivables, TreasuryPolicyControl } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { AccountReconciliation } from "../../../../records/types/account-reconciliation.record.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { FinancialInstrument } from "../../../../records/types/financial-instrument.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { MoneyAccount } from "../../../../records/types/money-account.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { PayeeAccountCheck } from "../../../../records/types/payee-account-check.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Quote } from "../../../../records/types/quote.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const BankSynced = owed("bank-synced", "trigger", "an event with no module yet", "the bank sync runs");
const CashLineCrossed = owed("cash-line-crossed", "trigger", "an event with no module yet", "a cash line crosses a threshold");

// APQC PCF 8.0, element 10759, name: "Manage cash"
// APQC PCF 8.0, element 10759, definition: "Taking care of all cash-related activities in the business. Manage and reconcile cash positions. Manage cash equivalents. Process and oversee electronic fund transfers. Develop cash flow forecasts. Manage cash flows. Produce cash management accounting transactions and reports. Manage and oversee banking relationships. Analyze, negotiate, resolve, and confirm bank fees."
// Ours, printed from the slots below, name: "Manage the financial position in cash"
// Ours, printed from the slots below, definition: "Manage the financial position in cash, so that the business can pay what it owes, and is not surprised by a move in cash. How much is held or owed is stated by money summary, which activity 9.7.2.1 computes. When it falls due is stated by the forecast record and the invoice record. With whom is stated by the money account record. What could change its worth is stated by the forecast record. The limit it stays within is stated by the policy record. What is done to hold it there is stated by the decision record and the payment record. It starts when the bank sync runs, the intake of a new business is finished or a cash line crosses a threshold. It reads the connection, invoice, payment, payables, receivables, budget, forecast, financial instrument, obligation, policy, quote and relationship records. It is held to the treasury policy and decision rights records. The finance agent performs it. It writes the money account, financial instrument, payment, forecast, journal entry, decision record, invoice, request, account reconciliation and payee account check records. It computes money summary."
export const e9_7_2: Element = {
  id: "9.7.2", level: 3, parent: E9_7,
  pcf_id: 10759,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(FinancialPosition, { of: MoneyAccount, words: "cash" }, {
    amount: proposed({ computed: MoneySummaryComputation, from: E9_7_2_1 }, TEMPLATE_DRAFT),
    date: proposed([{ record: Forecast }, { record: Invoice }], TEMPLATE_DRAFT),
    with: proposed({ record: MoneyAccount }, TEMPLATE_DRAFT),
    moves: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    limit: proposed({ record: Policy }, TEMPLATE_DRAFT),
    answer: proposed([{ record: DecisionRecord }, { record: Payment }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: MoneyAccount, type: "stored", place: "inside" },
    { record: FinancialInstrument, type: "stored", place: "inside" },
    { record: Payment, type: "stored", place: "inside" },
    { record: Forecast, type: "stored", place: "inside" },
    { record: JournalEntry, type: "stored", place: "inside" },
    { record: MoneySummary, type: "computed", place: "inside", by: MoneySummaryComputation },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Invoice, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: AccountReconciliation, type: "stored", place: "inside" },
    { record: PayeeAccountCheck, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: Payables, place: "inside" },
    { record: Receivables, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: FinancialInstrument, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Policy, place: "inside" },
    { record: Quote, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: TreasuryPolicyControl, source: E9 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: BankSynced },
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: CashLineCrossed },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_3_2,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E9_1_2,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E9_1_1,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
