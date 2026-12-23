import { E9_3_2, E9_3_2_8 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { LedgerAccountTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AccountingPoliciesControl, FinanceAgent, TrialBalanceComputation } from "../../../../shared/owed.ts";
import { ExchangeRate } from "../../../../../records/types/exchange-rate.record.ts";
import { ExpenseClaim } from "../../../../../records/types/expense-claim.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { PayRun } from "../../../../../records/types/pay-run.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";

// APQC PCF 8.0, element 10820, name: "Process journal entries"
// APQC PCF 8.0, element 10820, definition: "Making ledger and trial balance accounts from journal entries. This process requires the organization to record every transaction into accounts done by business. It is a base documents for preparing final accounts of company."
// Ours, printed from the slots below, name: "Post to the accounts for every bill, payment, expense claim and pay run"
// Ours, printed from the slots below, definition: "Post to the accounts for every bill, payment, expense claim and pay run, so that what came in and went out for every bill, payment, expense claim and pay run can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is trial balance, which activity 9.3.2.8 computes. It is agreed with the invoice record, the payment record, the expense claim record and the pay run record. When it is closed is stated by nothing, because no record says when a period is closed to new entries. Who may post to it is stated by the permission record. It starts when the ledger account record is written. It reads the invoice, payment, expense claim, pay run, exchange rate and ledger account records. It is held to the accounting policies record. The finance agent performs it. It writes the journal entry record."
export const e9_3_2_2: Element = {
  id: "9.3.2.2", level: 4, parent: E9_3_2,
  pcf_id: 10820,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.51), content: proposed("post to", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: JournalEntry, words: "every bill, payment, expense claim and pay run" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    balance: proposed({ computed: TrialBalanceComputation, from: E9_3_2_8 }, TEMPLATE_DRAFT),
    proof: proposed([{ record: Invoice }, { record: Payment }, { record: ExpenseClaim }, { record: PayRun }], TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when a period is closed to new entries" }, TEMPLATE_DRAFT),
    keeper: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: ExpenseClaim, place: "inside" },
    { record: PayRun, place: "inside" },
    { record: ExchangeRate, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: AccountingPoliciesControl, source: E9_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
