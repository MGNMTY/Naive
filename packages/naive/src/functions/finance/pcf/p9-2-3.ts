// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E9, E9_1_5, E9_2, E9_2_3, E9_2_3_4, E9_3_2, E9_3_2_8, E9_3_4, E9_7_2 } from "./handles.ts";
import { E13_7_3, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { E12_3_1 } from "../../external-relationships/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { LedgerAccountTemplate, PolicyTemplate, ProcessTemplate, ReportTemplate, TransactionTemplate } from "../../metamodel/head-nouns.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { ElementOwners } from "../../../records/types/element-owners.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { MoneyAccount } from "../../../records/types/money-account.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ReceivablesComputation = owed("receivables", "computation", "a computation with no module yet");
const TrialBalanceComputation = owed("trial-balance", "computation", "a computation with no module yet");
const ArPolicyControl = owed("ar-policy", "control", "a rule the function views name, with no module yet", "AR policy");
const CollectionDecision = owed("collection", "decision", "a decision kind with no module yet", "collection");
const CreditDecision = owed("credit", "decision", "a decision kind with no module yet", "credit");
const CustomerAccount = owed("customer-account", "record-type", "the function views name it; its schema is not built");
const Receivables = owed("receivables", "record-type", "a derived record type with no module yet");
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const BankSyncReportedMoneyIn = owed("bank-sync-reported-money-in", "trigger", "an event with no module yet", "the bank sync reports money in");

// APQC PCF 8.0, element 10744, name: "Process accounts receivable (AR)"
// APQC PCF 8.0, element 10744, definition: "Processing payments due from customers. This includes all processing of funds received, whether by check or electronically. This does not include the generation of invoices."
// Ours, printed from the slots below, name: "Run the process for taking in customers' payments and matching them to bills"
// Ours, printed from the slots below, definition: "Run the process for taking in customers' payments and matching them to bills, so that taking in customers' payments and matching them to bills comes out the same way each time, whoever does the work. What starts it is stated by the connection record and the money account record. What it takes in is stated by the money account record and the invoice record. The steps are stated by the process record. The rules it is held to are stated by the policy record. What comes out is stated by the payment record and the journal entry record. Whether it goes right is seen from receivables, which activity 9.2.3.4 computes. Who answers for it is stated by the process record and the element owners record. It starts when the bank sync reports money in. It reads the invoice, money account, connection and customer account records. It is held to the AR policy record. The finance agent performs it. It writes the payment, policy and journal entry records. It computes receivables."
export const e9_2_3: Element = {
  id: "9.2.3", level: 3, parent: E9_2,
  pcf_id: 10744,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Payment, words: "taking in customers' payments and matching them to bills" }, {
    start: proposed([{ record: Connection }, { record: MoneyAccount }], TEMPLATE_DRAFT),
    uses: proposed([{ record: MoneyAccount }, { record: Invoice }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    result: proposed([{ record: Payment }, { record: JournalEntry }], TEMPLATE_DRAFT),
    watched: proposed({ computed: ReceivablesComputation, from: E9_2_3_4 }, TEMPLATE_DRAFT),
    owner: proposed([{ record: Process }, { record: ElementOwners }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Payment, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: Receivables, type: "computed", place: "inside", by: ReceivablesComputation },
    { record: JournalEntry, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: MoneyAccount, place: "inside" },
    { record: Connection, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: ArPolicyControl, source: E9 }], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: BankSyncReportedMoneyIn }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_3_2,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E9_7_2,"kind":"input"},{"to":E12_3_1,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E9_1_5,"kind":"input"},{"to":E13_8_6,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 10799, name: "Establish AR policies"
// APQC PCF 8.0, element 10799, definition: "Creating rules and regulations to be followed in case of credit sales to customers. Create rules and procedures to follow at the time of sale (e.g., the allowable number of installments)."
// Ours, printed from the slots below, name: "Write the policy on how customers pay and how their payments are matched to bills"
// Ours, printed from the slots below, definition: "Write the policy on how customers pay and how their payments are matched to bills, so that every case of how customers pay and how their payments are matched to bills is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from receivables, which activity 9.2.3.4 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. It starts when the bank sync reports money in. It reads the receivables record. It is held to the AR policy record. The finance agent performs it. It writes the policy record."
export const e9_2_3_1: Element = {
  id: "9.2.3.1", level: 4, parent: E9_2_3,
  pcf_id: 10799,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: Payment, words: "how customers pay and how their payments are matched to bills" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: ReceivablesComputation, from: E9_2_3_4 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Receivables, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10800, name: "Receive/Deposit customer payments"
// APQC PCF 8.0, element 10800, definition: "Collecting cash from customers. Deposit it into bank account. Make entries into the books of accounts."
// Ours, printed from the slots below, name: "Take in each transaction for a customer's payment"
// Ours, printed from the slots below, definition: "Take in each transaction for a customer's payment, so that the money for a customer's payment moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the payment record. How much is stated by the payment record. What entitles it is stated by the payment record. When it is due, and when it moved, is stated by the payment record. It is approved by nothing, because money coming in needs no approval. Where it is booked is stated by the journal entry record. It starts when the bank sync reports money in. It reads the connection and money account records. It is held to the AR policy record. The finance agent performs it. It writes the payment record."
export const e9_2_3_2: Element = {
  id: "9.2.3.2", level: 4, parent: E9_2_3,
  pcf_id: 10800,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.41), content: proposed("take in", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: Payment, words: "a customer's payment" }, {
    parties: proposed({ record: Payment }, TEMPLATE_DRAFT),
    amount: proposed({ record: Payment }, TEMPLATE_DRAFT),
    reason: proposed({ record: Payment }, TEMPLATE_DRAFT),
    date: proposed({ record: Payment }, TEMPLATE_DRAFT),
    approved_by: proposed({ none: "money coming in needs no approval" }, TEMPLATE_DRAFT),
    booked: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Payment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: MoneyAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "event", ref: BankSyncReportedMoneyIn }], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10801, name: "Apply cash remittances"
// APQC PCF 8.0, element 10801, definition: "Checking and moving funds between countries for business activities, typically through authorized remittance agents."
// Ours, printed from the slots below, name: "Match each transaction for a bill and the payment that settles it"
// Ours, printed from the slots below, definition: "Match each transaction for a bill and the payment that settles it, so that the money for a bill and the payment that settles it moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the invoice record. How much is stated by the invoice record and the payment record. What entitles it is stated by the invoice record. When it is due, and when it moved, is stated by the invoice record and the payment record. It is approved by nothing, because the match follows the policy and no person approves it. Where it is booked is stated by the payment record. It starts when the bank sync reports money in. It reads the payment, invoice and customer account records. It is held to the AR policy record. The finance agent performs it. It writes the payment record."
export const e9_2_3_3: Element = {
  id: "9.2.3.3", level: 4, parent: E9_2_3,
  pcf_id: 10801,
  verb: { generic: proposed("combine", TEMPLATE_DRAFT), content: proposed("match", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: Payment, words: "a bill and the payment that settles it" }, {
    parties: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    amount: proposed([{ record: Invoice }, { record: Payment }], TEMPLATE_DRAFT),
    reason: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    date: proposed([{ record: Invoice }, { record: Payment }], TEMPLATE_DRAFT),
    approved_by: proposed({ none: "the match follows the policy and no person approves it" }, TEMPLATE_DRAFT),
    booked: proposed({ record: Payment }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Payment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Payment, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: ArPolicyControl, source: E9_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10802, name: "Prepare AR reports"
// APQC PCF 8.0, element 10802, definition: "Preparing reports that detail balances due or what to collect from customers at a certain point in time."
// Ours, printed from the slots below, name: "Prepare the report on each unpaid bill and its age"
// Ours, printed from the slots below, definition: "Prepare the report on each unpaid bill and its age, so that its readers know how each unpaid bill and its age stands, and can trust the figures without asking again. Who reads it is stated by nothing, because no record says who reads the list of unpaid bills. What they decide with it is stated by the collection decision and the credit decision. The period it covers is stated by receivables, which activity 9.2.3.4 computes. What it says is stated by receivables, which activity 9.2.3.4 computes. Its figures come from the invoice record and the payment record. When it is due is stated by nothing, because it is worked out again each time it is read. Who stands behind it is stated by the element owners record. It starts when the payment record is written. It reads the invoice, payment and customer account records. It is held to the AR policy record. The finance agent performs it. It computes receivables."
export const e9_2_3_4: Element = {
  id: "9.2.3.4", level: 4, parent: E9_2_3,
  pcf_id: 10802,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ReportTemplate, { of: Invoice, words: "each unpaid bill and its age" }, {
    readers: proposed({ none: "no record says who reads the list of unpaid bills" }, TEMPLATE_DRAFT),
    decides: proposed([{ decision: CollectionDecision }, { decision: CreditDecision }], TEMPLATE_DRAFT),
    period: proposed({ computed: ReceivablesComputation, from: E9_2_3_4 }, TEMPLATE_DRAFT),
    content: proposed({ computed: ReceivablesComputation, from: E9_2_3_4 }, TEMPLATE_DRAFT),
    source: proposed([{ record: Invoice }, { record: Payment }], TEMPLATE_DRAFT),
    due: proposed({ none: "it is worked out again each time it is read" }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: ElementOwners }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Receivables, type: "computed", place: "inside", by: ReceivablesComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10803, name: "Post AR activity to the general ledger"
// APQC PCF 8.0, element 10803, definition: "Preparing the general ledger for account receivables from journals. Place all journal entries related to accounts receivables in the general ledger accounts of a business."
// Ours, printed from the slots below, name: "Post to the accounts for money customers have paid"
// Ours, printed from the slots below, definition: "Post to the accounts for money customers have paid, so that what came in and went out for money customers have paid can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is trial balance, which activity 9.3.2.8 computes. It is agreed with the payment record and the money account record. When it is closed is stated by nothing, because no record says when a period is closed to new entries. Who may post to it is stated by the permission record. It starts when the payment record is written. It reads the payment and invoice records. It is held to the AR policy record. The finance agent performs it. It writes the journal entry record."
export const e9_2_3_5: Element = {
  id: "9.2.3.5", level: 4, parent: E9_2_3,
  pcf_id: 10803,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.5), content: proposed("post to", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: Payment, words: "money customers have paid" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    balance: proposed({ computed: TrialBalanceComputation, from: E9_3_2_8 }, TEMPLATE_DRAFT),
    proof: proposed([{ record: Payment }, { record: MoneyAccount }], TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when a period is closed to new entries" }, TEMPLATE_DRAFT),
    keeper: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Payment, place: "inside" },
    { record: Invoice, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
