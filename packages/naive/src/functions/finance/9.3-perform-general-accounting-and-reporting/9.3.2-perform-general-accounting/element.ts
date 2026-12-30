import { E13_1_4, E13_7_3, E13_8_10, E13_8_6 } from "../../../capabilities/handles.ts";
import { E12_3_1 } from "../../../external-relationships/handles.ts";
import { E9, E9_1_1, E9_1_2, E9_1_4, E9_1_5, E9_3, E9_3_2_8, E9_3_4, E9_7_4, E9_9_2 } from "../../handles.ts";
import { E8_4_4 } from "../../../it/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E11_4_4 } from "../../../risk-and-compliance/handles.ts";
import { AccountingPoliciesControl, FinanceAgent, PayRunPaid, PeriodEnded, TrialBalance, TrialBalanceComputation } from "../../../shared/owed.ts";
import { E1_2_7 } from "../../../strategy/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { AccountReconciliation } from "../../../../records/types/account-reconciliation.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { ElementOwners } from "../../../../records/types/element-owners.record.ts";
import { ExchangeRate } from "../../../../records/types/exchange-rate.record.ts";
import { ExpenseClaim } from "../../../../records/types/expense-claim.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../records/types/ledger-account.record.ts";
import { MoneyAccount } from "../../../../records/types/money-account.record.ts";
import { PayRun } from "../../../../records/types/pay-run.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";

const InvoiceSent = owed("invoice-sent", "trigger", "an event with no module yet", "an invoice is sent");
const PaymentSettled = owed("payment-settled", "trigger", "an event with no module yet", "a payment settles");

// APQC PCF 8.0, element 10748, name: "Perform general accounting"
// APQC PCF 8.0, element 10748, definition: "Applying basic principles, concepts, and accounting practices in recording and preparing final accounts, and using accounting information in management."
// Ours, printed from the slots below, name: "Run the process for recording every transaction and closing each period"
// Ours, printed from the slots below, definition: "Run the process for recording every transaction and closing each period, so that recording every transaction and closing each period comes out the same way each time, whoever does the work. What starts it is stated by the invoice record, the payment record and the pay run record. What it takes in is stated by the invoice record, the payment record, the expense claim record, the pay run record and the ledger account record. The steps are stated by the process record. The rules it is held to are stated by the policy record. What comes out is stated by the journal entry record and trial balance, which activity 9.3.2.8 computes. Whether it goes right is seen from trial balance, which activity 9.3.2.8 computes. Who answers for it is stated by the process record and the element owners record. It starts when an invoice is sent, a payment settles, a pay run is paid or a period ends. It reads the invoice, payment, expense claim, pay run, money account, exchange rate, ledger account, fixed asset and connection records. It is held to the accounting policies record. The finance agent performs it. It writes the journal entry, ledger account and account reconciliation records. It computes trial balance."
export const e9_3_2: Element = {
  id: "9.3.2", level: 3, parent: E9_3,
  pcf_id: 10748,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.58), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: JournalEntry, words: "recording every transaction and closing each period" }, {
    start: proposed([{ record: Invoice }, { record: Payment }, { record: PayRun }], TEMPLATE_DRAFT),
    uses: proposed([{ record: Invoice }, { record: Payment }, { record: ExpenseClaim }, { record: PayRun }, { record: LedgerAccount }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    result: proposed([{ record: JournalEntry }, { computed: TrialBalanceComputation, from: E9_3_2_8 }], TEMPLATE_DRAFT),
    watched: proposed({ computed: TrialBalanceComputation, from: E9_3_2_8 }, TEMPLATE_DRAFT),
    owner: proposed([{ record: Process }, { record: ElementOwners }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: JournalEntry, type: "stored", place: "inside" },
    { record: LedgerAccount, type: "stored", place: "inside" },
    { record: TrialBalance, type: "computed", place: "inside", by: TrialBalanceComputation },
    { record: AccountReconciliation, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: ExpenseClaim, place: "inside" },
    { record: PayRun, place: "inside" },
    { record: MoneyAccount, place: "inside" },
    { record: ExchangeRate, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Connection, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: AccountingPoliciesControl, source: E9 }], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: InvoiceSent },
    { kind: "event", ref: PaymentSettled },
    { kind: "event", ref: PayRunPaid },
    { kind: "schedule", ref: PeriodEnded },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_1_5,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E12_3_1,"kind":"input"},{"to":E9_1_1,"kind":"input"},{"to":E9_1_2,"kind":"input"},{"to":E9_1_4,"kind":"input"},{"to":E9_7_4,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E9_9_2,"kind":"input"},{"to":E11_4_4,"kind":"input"},{"to":E13_1_4,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E8_4_4,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};
