// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E9, E9_1_1, E9_1_2, E9_1_4, E9_1_4_2, E9_1_5, E9_3, E9_3_2, E9_3_2_8, E9_3_4, E9_7_4, E9_9_2 } from "./handles.ts";
import { E13_1_4, E13_7_3, E13_8_6, E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { E12_3_1 } from "../../external-relationships/pcf/handles.ts";
import { E8_4_4 } from "../../it/pcf/handles.ts";
import { E11_4_4 } from "../../risk-and-compliance/pcf/handles.ts";
import { E1_2_7 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ClassificationTemplate, LedgerAccountTemplate, ProcessTemplate, ReportTemplate } from "../../metamodel/head-nouns.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { ElementOwners } from "../../../records/types/element-owners.record.ts";
import { ExchangeRate } from "../../../records/types/exchange-rate.record.ts";
import { ExpenseClaim } from "../../../records/types/expense-claim.record.ts";
import { FinancialStatement } from "../../../records/types/financial-statement.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { MoneyAccount } from "../../../records/types/money-account.record.ts";
import { OrgUnit } from "../../../records/types/org-unit.record.ts";
import { PayRun } from "../../../records/types/pay-run.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CostDriverMeasuresComputation = owed("cost-driver-measures", "computation", "a computation with no module yet");
const TrialBalanceComputation = owed("trial-balance", "computation", "a computation with no module yet");
const AccountingPoliciesControl = owed("accounting-policies", "control", "a rule the function views name, with no module yet", "accounting policies");
const TrialBalance = owed("trial-balance", "record-type", "a derived record type with no module yet");
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const InvoiceSent = owed("invoice-sent", "trigger", "an event with no module yet", "an invoice is sent");
const PaymentSettled = owed("payment-settled", "trigger", "an event with no module yet", "a payment settles");
const PayRunPaid = owed("pay-run-paid", "trigger", "an event with no module yet", "a pay run is paid");
const PeriodEnded = owed("period-ended", "trigger", "a schedule with no module yet", "a period ends");

// APQC PCF 8.0, element 10748, name: "Perform general accounting"
// APQC PCF 8.0, element 10748, definition: "Applying basic principles, concepts, and accounting practices in recording and preparing final accounts, and using accounting information in management."
// Ours, printed from the slots below, name: "Run the process for recording every transaction and closing each period"
// Ours, printed from the slots below, definition: "Run the process for recording every transaction and closing each period, so that recording every transaction and closing each period comes out the same way each time, whoever does the work. What starts it is stated by the invoice record, the payment record and the pay run record. What it takes in is stated by the invoice record, the payment record, the expense claim record, the pay run record and the ledger account record. The steps are stated by the process record. The rules it is held to are stated by the policy record. What comes out is stated by the journal entry record and trial balance, which activity 9.3.2.8 computes. Whether it goes right is seen from trial balance, which activity 9.3.2.8 computes. Who answers for it is stated by the process record and the element owners record. It starts when an invoice is sent, a payment settles, a pay run is paid or a period ends. It reads the invoice, payment, expense claim, pay run, money account, exchange rate, ledger account, fixed asset and connection records. It is held to the accounting policies record. The finance agent performs it. It writes the journal entry and ledger account records. It computes trial balance."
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

// APQC PCF 8.0, element 10819, name: "Maintain chart of accounts"
// APQC PCF 8.0, element 10819, definition: "Preparing trial balance account from general ledgers. List all accounts used in the general ledger. Alter accounts according to business requirements."
// Ours, printed from the slots below, name: "Keep the classification of amounts in the books"
// Ours, printed from the slots below, definition: "Keep the classification of amounts in the books, so that two people put the same amounts in the books in the same group. The groups are stated by the ledger account record. Which group is part of which is stated by the ledger account record. What puts a thing in a group is stated by the ledger account record and the policy record. Who relies on it is stated by the journal entry record and the financial statement record. It is changed only by the permission record. It starts when an invoice is sent, a payment settles, a pay run is paid or a period ends. It reads the ledger account and connection records. It is held to the accounting policies record. The finance agent performs it. It writes the ledger account record."
export const e9_3_2_1: Element = {
  id: "9.3.2.1", level: 4, parent: E9_3_2,
  pcf_id: 10819,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.54), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ClassificationTemplate, { of: LedgerAccount, words: "amounts in the books" }, {
    groups: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    order: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    test: proposed([{ record: LedgerAccount }, { record: Policy }], TEMPLATE_DRAFT),
    used_by: proposed([{ record: JournalEntry }, { record: FinancialStatement }], TEMPLATE_DRAFT),
    changed_by: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LedgerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: LedgerAccount, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: AccountingPoliciesControl, source: E9_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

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

// APQC PCF 8.0, element 10821, name: "Process allocations"
// APQC PCF 8.0, element 10821, definition: "Allocating funds across functions. Apportion funds in line with the budgets created. Formalize allocations in centralized internal records."
// Ours, printed from the slots below, name: "Post to the accounts for costs shared by several parts of the business"
// Ours, printed from the slots below, definition: "Post to the accounts for costs shared by several parts of the business, so that what came in and went out for costs shared by several parts of the business can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is trial balance, which activity 9.3.2.8 computes. It is agreed with cost driver measures, which activity 9.1.4.2 computes. When it is closed is stated by nothing, because no record says when a period is closed to new entries. Who may post to it is stated by the permission record. It starts when the ledger account record is written. It reads the journal entry and ledger account records. It is held to the accounting policies record. The finance agent performs it. It writes the journal entry record."
export const e9_3_2_3: Element = {
  id: "9.3.2.3", level: 4, parent: E9_3_2,
  pcf_id: 10821,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("post to", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: OrgUnit, words: "costs shared by several parts of the business" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    balance: proposed({ computed: TrialBalanceComputation, from: E9_3_2_8 }, TEMPLATE_DRAFT),
    proof: proposed({ computed: CostDriverMeasuresComputation, from: E9_1_4_2 }, TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when a period is closed to new entries" }, TEMPLATE_DRAFT),
    keeper: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: AccountingPoliciesControl, source: E9_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10822, name: "Process period end adjustments"
// APQC PCF 8.0, element 10822, definition: "Updating journal entries to adjust the balance of income and expenses at the end of an accounting period."
// Ours, printed from the slots below, name: "Adjust the accounts for income and costs that belong to the period being closed"
// Ours, printed from the slots below, definition: "Adjust the accounts for income and costs that belong to the period being closed, so that what came in and went out for income and costs that belong to the period being closed can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is trial balance, which activity 9.3.2.8 computes. It is agreed with the invoice record and the fixed asset record. When it is closed is stated by nothing, because no record says when a period is closed to new entries. Who may post to it is stated by the permission record. It starts when a period ends. It reads the journal entry, ledger account, fixed asset and invoice records. It is held to the accounting policies record. The finance agent performs it. It writes the journal entry record."
export const e9_3_2_4: Element = {
  id: "9.3.2.4", level: 4, parent: E9_3_2,
  pcf_id: 10822,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("adjust", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: JournalEntry, words: "income and costs that belong to the period being closed" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    balance: proposed({ computed: TrialBalanceComputation, from: E9_3_2_8 }, TEMPLATE_DRAFT),
    proof: proposed([{ record: Invoice }, { record: FixedAsset }], TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when a period is closed to new entries" }, TEMPLATE_DRAFT),
    keeper: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Invoice, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: AccountingPoliciesControl, source: E9_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "schedule", ref: PeriodEnded }], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10823, name: "Post and reconcile intercompany transactions"
// APQC PCF 8.0, element 10823, definition: "Checking accounts separately for a parent and subsidiary company. Manage relationship between a parent company and subsidiaries. Document intercompany transactions in separate financial statements."
// Ours, printed from the slots below, name: "Post to the accounts for dealings between companies in the group"
// Ours, printed from the slots below, definition: "Post to the accounts for dealings between companies in the group, so that what came in and went out for dealings between companies in the group can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is trial balance, which activity 9.3.2.8 computes. It is agreed with the invoice record and the payment record. When it is closed is stated by nothing, because no record says when a period is closed to new entries. Who may post to it is stated by the permission record. It starts when the ledger account record is written. It reads the journal entry, ledger account, invoice, payment and exchange rate records. It is held to the accounting policies record. The finance agent performs it. It writes the journal entry record."
export const e9_3_2_5: Element = {
  id: "9.3.2.5", level: 4, parent: E9_3_2,
  pcf_id: 10823,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.55), content: proposed("post to", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: JournalEntry, words: "dealings between companies in the group" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    balance: proposed({ computed: TrialBalanceComputation, from: E9_3_2_8 }, TEMPLATE_DRAFT),
    proof: proposed([{ record: Invoice }, { record: Payment }], TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when a period is closed to new entries" }, TEMPLATE_DRAFT),
    keeper: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: ExchangeRate, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: AccountingPoliciesControl, source: E9_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10824, name: "Reconcile general ledger accounts"
// APQC PCF 8.0, element 10824, definition: "Reviewing general ledger accounts for a parent and subsidiaries companies. Validate the integrity of account balances on the company's general ledger of accounts. Review and compare general ledger accounts balances with source documents to ensure that balances match."
// Ours, printed from the slots below, name: "Reconcile the accounts for every balance in the books"
// Ours, printed from the slots below, definition: "Reconcile the accounts for every balance in the books, so that what came in and went out for every balance in the books can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is trial balance, which activity 9.3.2.8 computes. It is agreed with the money account record, the connection record and the payment record. When it is closed is stated by nothing, because no record says when a period is closed to new entries. Who may post to it is stated by the permission record. It starts when the ledger account record is written. It reads the journal entry, ledger account, money account, connection and payment records. It is held to the accounting policies record. The finance agent performs it. It writes the journal entry record."
export const e9_3_2_6: Element = {
  id: "9.3.2.6", level: 4, parent: E9_3_2,
  pcf_id: 10824,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("reconcile", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: LedgerAccount, words: "every balance in the books" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    balance: proposed({ computed: TrialBalanceComputation, from: E9_3_2_8 }, TEMPLATE_DRAFT),
    proof: proposed([{ record: MoneyAccount }, { record: Connection }, { record: Payment }], TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when a period is closed to new entries" }, TEMPLATE_DRAFT),
    keeper: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: MoneyAccount, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Payment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure that balances match", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10825, name: "Perform consolidations and process eliminations"
// APQC PCF 8.0, element 10825, definition: "Aggregating different processes in the business. Eliminate discontinued processes."
// Ours, printed from the slots below, name: "Combine the accounts for all companies in the group"
// Ours, printed from the slots below, definition: "Combine the accounts for all companies in the group, so that what came in and went out for all companies in the group can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is trial balance, which activity 9.3.2.8 computes. It is agreed with nothing, because no record holds what combined accounts are checked against once dealings inside the group are taken out. When it is closed is stated by nothing, because no record says when a period is closed to new entries. Who may post to it is stated by the permission record. It starts when the ledger account record is written. It reads the journal entry, ledger account and exchange rate records. It is held to the accounting policies record. The finance agent performs it. It writes the journal entry record."
export const e9_3_2_7: Element = {
  id: "9.3.2.7", level: 4, parent: E9_3_2,
  pcf_id: 10825,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("combine", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: LedgerAccount, words: "all companies in the group" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    balance: proposed({ computed: TrialBalanceComputation, from: E9_3_2_8 }, TEMPLATE_DRAFT),
    proof: proposed({ none: "no record holds what combined accounts are checked against once dealings inside the group are taken out" }, TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when a period is closed to new entries" }, TEMPLATE_DRAFT),
    keeper: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: ExchangeRate, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: AccountingPoliciesControl, source: E9_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10826, name: "Prepare trial balance"
// APQC PCF 8.0, element 10826, definition: "Balancing debit and credit balances of trial balance to preparing final accounts. Calculate the total debits and credits in company's accounts. Correspond the sum of all debits with the sum of all credits. Adjust entries as appropriate."
// Ours, printed from the slots below, name: "Prepare the report on the balance of every account at the end of a period"
// Ours, printed from the slots below, definition: "Prepare the report on the balance of every account at the end of a period, so that its readers know how the balance of every account at the end of a period stands, and can trust the figures without asking again. Who reads it is stated by nothing, because no record says who reads the trial balance. What they decide with it is stated by the journal entry record. The period it covers is stated by trial balance, which activity 9.3.2.8 computes. What it says is stated by trial balance, which activity 9.3.2.8 computes. Its figures come from the journal entry record and the ledger account record. When it is due is stated by nothing, because no record says how soon after a period ends this is due. Who stands behind it is stated by the element owners record. It starts when the journal entry record is written or the ledger account record is written. It reads the journal entry and ledger account records. It is held to the accounting policies record. The finance agent performs it. It computes trial balance."
export const e9_3_2_8: Element = {
  id: "9.3.2.8", level: 4, parent: E9_3_2,
  pcf_id: 10826,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.45), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ReportTemplate, { of: TrialBalance, words: "the balance of every account at the end of a period" }, {
    readers: proposed({ none: "no record says who reads the trial balance" }, TEMPLATE_DRAFT),
    decides: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    period: proposed({ computed: TrialBalanceComputation, from: E9_3_2_8 }, TEMPLATE_DRAFT),
    content: proposed({ computed: TrialBalanceComputation, from: E9_3_2_8 }, TEMPLATE_DRAFT),
    source: proposed([{ record: JournalEntry }, { record: LedgerAccount }], TEMPLATE_DRAFT),
    due: proposed({ none: "no record says how soon after a period ends this is due" }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: ElementOwners }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrialBalance, type: "computed", place: "inside", by: TrialBalanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10827, name: "Prepare and post management adjustments"
// APQC PCF 8.0, element 10827, definition: "Accounting for changes due to country-level policy changes. Record adjustments made by management in the accounts."
// Ours, printed from the slots below, name: "Post to the accounts for corrections managers make after the trial balance"
// Ours, printed from the slots below, definition: "Post to the accounts for corrections managers make after the trial balance, so that what came in and went out for corrections managers make after the trial balance can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is trial balance, which activity 9.3.2.8 computes. It is agreed with nothing, because a manager's correction has no bill or payment behind it to agree with. When it is closed is stated by nothing, because no record says when a period is closed to new entries. Who may post to it is stated by the permission record and the decision rights record. It starts when the trial balance record is written or the ledger account record is written. It reads the trial balance, journal entry and ledger account records. It is held to the accounting policies record. The finance agent performs it. It writes the journal entry record."
export const e9_3_2_9: Element = {
  id: "9.3.2.9", level: 4, parent: E9_3_2,
  pcf_id: 10827,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("post to", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: TrialBalance, words: "corrections managers make after the trial balance" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    balance: proposed({ computed: TrialBalanceComputation, from: E9_3_2_8 }, TEMPLATE_DRAFT),
    proof: proposed({ none: "a manager's correction has no bill or payment behind it to agree with" }, TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when a period is closed to new entries" }, TEMPLATE_DRAFT),
    keeper: proposed([{ record: Permission }, { record: DecisionRights }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TrialBalance, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: AccountingPoliciesControl, source: E9_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
