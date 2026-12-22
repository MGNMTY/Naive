// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E9, E9_1_1, E9_1_2, E9_1_4, E9_1_5, E9_3, E9_3_2, E9_3_4, E9_7_4, E9_9_2 } from "./handles.ts";
import { E13_1_4, E13_7_3, E13_8_6, E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { E12_3_1 } from "../../external-relationships/pcf/handles.ts";
import { E8_4_4 } from "../../it/pcf/handles.ts";
import { E11_4_4 } from "../../risk-and-compliance/pcf/handles.ts";
import { E1_2_7 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { TrialBalanceComputation } from "../../metamodel/owed-computations.ts";
import { AccountingPoliciesControl } from "../../metamodel/owed-controls.ts";
import { TrialBalance } from "../../metamodel/owed-records.ts";
import { FinanceAgent } from "../../metamodel/owed-roles.ts";
import { InvoiceSent, PaymentSettled, PayRunPaid, PeriodEnded } from "../../metamodel/owed-triggers.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { ExchangeRate } from "../../../records/types/exchange-rate.record.ts";
import { ExpenseClaim } from "../../../records/types/expense-claim.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { MoneyAccount } from "../../../records/types/money-account.record.ts";
import { PayRun } from "../../../records/types/pay-run.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";

// APQC PCF 8.0, element 10748, name: "Perform general accounting"
// APQC PCF 8.0, element 10748, definition: "Applying basic principles, concepts, and accounting practices in recording and preparing final accounts, and using accounting information in management."
export const e9_3_2: Element = {
  id: "9.3.2", level: 3, parent: E9_3,
  pcf_id: 10748,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.58), content: proposed("account", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E9_1_5,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E12_3_1,"kind":"input"},{"to":E9_1_1,"kind":"input"},{"to":E9_1_2,"kind":"input"},{"to":E9_1_4,"kind":"input"},{"to":E9_7_4,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E9_9_2,"kind":"input"},{"to":E11_4_4,"kind":"input"},{"to":E13_1_4,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E8_4_4,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 10819, name: "Maintain chart of accounts"
// APQC PCF 8.0, element 10819, definition: "Preparing trial balance account from general ledgers. List all accounts used in the general ledger. Alter accounts according to business requirements."
export const e9_3_2_1: Element = {
  id: "9.3.2.1", level: 4, parent: E9_3_2,
  pcf_id: 10819,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.54), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: LedgerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: LedgerAccount, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: AccountingPoliciesControl, source: E9_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10820, name: "Process journal entries"
// APQC PCF 8.0, element 10820, definition: "Making ledger and trial balance accounts from journal entries. This process requires the organization to record every transaction into accounts done by business. It is a base documents for preparing final accounts of company."
export const e9_3_2_2: Element = {
  id: "9.3.2.2", level: 4, parent: E9_3_2,
  pcf_id: 10820,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.51), content: proposed("process", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10821, name: "Process allocations"
// APQC PCF 8.0, element 10821, definition: "Allocating funds across functions. Apportion funds in line with the budgets created. Formalize allocations in centralized internal records."
export const e9_3_2_3: Element = {
  id: "9.3.2.3", level: 4, parent: E9_3_2,
  pcf_id: 10821,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("allocate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: AccountingPoliciesControl, source: E9_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10822, name: "Process period end adjustments"
// APQC PCF 8.0, element 10822, definition: "Updating journal entries to adjust the balance of income and expenses at the end of an accounting period."
export const e9_3_2_4: Element = {
  id: "9.3.2.4", level: 4, parent: E9_3_2,
  pcf_id: 10822,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("adjust", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10823, name: "Post and reconcile intercompany transactions"
// APQC PCF 8.0, element 10823, definition: "Checking accounts separately for a parent and subsidiary company. Manage relationship between a parent company and subsidiaries. Document intercompany transactions in separate financial statements."
export const e9_3_2_5: Element = {
  id: "9.3.2.5", level: 4, parent: E9_3_2,
  pcf_id: 10823,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.55), content: proposed("post", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10824, name: "Reconcile general ledger accounts"
// APQC PCF 8.0, element 10824, definition: "Reviewing general ledger accounts for a parent and subsidiaries companies. Validate the integrity of account balances on the company's general ledger of accounts. Review and compare general ledger accounts balances with source documents to ensure that balances match."
export const e9_3_2_6: Element = {
  id: "9.3.2.6", level: 4, parent: E9_3_2,
  pcf_id: 10824,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("reconcile", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: MoneyAccount, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Payment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure that balances match", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10825, name: "Perform consolidations and process eliminations"
// APQC PCF 8.0, element 10825, definition: "Aggregating different processes in the business. Eliminate discontinued processes."
export const e9_3_2_7: Element = {
  id: "9.3.2.7", level: 4, parent: E9_3_2,
  pcf_id: 10825,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("consolidate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: ExchangeRate, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: AccountingPoliciesControl, source: E9_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10826, name: "Prepare trial balance"
// APQC PCF 8.0, element 10826, definition: "Balancing debit and credit balances of trial balance to preparing final accounts. Calculate the total debits and credits in company's accounts. Correspond the sum of all debits with the sum of all credits. Adjust entries as appropriate."
export const e9_3_2_8: Element = {
  id: "9.3.2.8", level: 4, parent: E9_3_2,
  pcf_id: 10826,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.45), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: TrialBalance, type: "computed", place: "inside", by: TrialBalanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10827, name: "Prepare and post management adjustments"
// APQC PCF 8.0, element 10827, definition: "Accounting for changes due to country-level policy changes. Record adjustments made by management in the accounts."
export const e9_3_2_9: Element = {
  id: "9.3.2.9", level: 4, parent: E9_3_2,
  pcf_id: 10827,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TrialBalance, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: AccountingPoliciesControl, source: E9_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
