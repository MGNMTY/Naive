// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E9, E9_1_5, E9_2, E9_2_3_4, E9_2_4, E9_2_4_6, E9_3_2, E9_3_2_8, E9_3_4 } from "./handles.ts";
import { E13_7_3, E13_8_5, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { E12_3_1 } from "../../external-relationships/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AgreementTemplate, AssessmentTemplate, DecisionTemplate, FeedbackTemplate, LedgerAccountTemplate, PolicyTemplate, ProcessTemplate, RequestTemplate } from "../../metamodel/head-nouns.ts";
import { ActivityAssignments } from "../../../records/types/activity-assignments.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { ElementOwners } from "../../../records/types/element-owners.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { LegalMatter } from "../../../records/types/legal-matter.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ReceivablesComputation = owed("receivables", "computation", "a computation with no module yet");
const TrialBalanceComputation = owed("trial-balance", "computation", "a computation with no module yet");
const DelinquencyPolicyControl = owed("delinquency-policy", "control", "a rule the function views name, with no module yet", "delinquency policy");
const CollectionDecision = owed("collection", "decision", "a decision kind with no module yet", "collection");
const CustomerAccount = owed("customer-account", "record-type", "the function views name it; its schema is not built");
const Receivables = owed("receivables", "record-type", "a derived record type with no module yet");
const RecoveryRequest = owed("recovery", "request", "a request kind with no module yet", "recovery");
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const InvoicePastDue = owed("invoice-past-due", "trigger", "a schedule with no module yet", "an invoice passes its due date");

// APQC PCF 8.0, element 10745, name: "Manage and process collections"
// APQC PCF 8.0, element 10745, definition: "Posting entries to respective accounts, and preparing accounts for receivables. Manage the cash collected by the business from its debtors. Record it in the books of accounts to provide clear information about the availability of the cash."
// Ours, printed from the slots below, name: "Run the process for collecting money customers are late in paying"
// Ours, printed from the slots below, definition: "Run the process for collecting money customers are late in paying, so that collecting money customers are late in paying comes out the same way each time, whoever does the work. What starts it is stated by the invoice record and receivables, which activity 9.2.3.4 computes. What it takes in is stated by the invoice record, the payment record and the customer account record. The steps are stated by the process record. The rules it is held to are stated by the policy record. What comes out is stated by the collection decision and the payment record. Whether it goes right is seen from receivables, which activity 9.2.3.4 computes. Who answers for it is stated by the process record and the element owners record. It starts when an invoice passes its due date. It reads the receivables, invoice, payment and customer account records. It is held to the delinquency policy and decision rights records. The finance agent performs it. It writes the policy and journal entry records. It records the collection decision. It raises a recovery request."
export const e9_2_4: Element = {
  id: "9.2.4", level: 3, parent: E9_2,
  pcf_id: 10745,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.38), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Invoice, words: "collecting money customers are late in paying" }, {
    start: proposed([{ record: Invoice }, { computed: ReceivablesComputation, from: E9_2_3_4 }], TEMPLATE_DRAFT),
    uses: proposed([{ record: Invoice }, { record: Payment }, { record: CustomerAccount }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    result: proposed([{ decision: CollectionDecision }, { record: Payment }], TEMPLATE_DRAFT),
    watched: proposed({ computed: ReceivablesComputation, from: E9_2_3_4 }, TEMPLATE_DRAFT),
    owner: proposed([{ record: Process }, { record: ElementOwners }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: CollectionDecision, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: JournalEntry, type: "stored", place: "inside" },
    { record: RecoveryRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Receivables, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DelinquencyPolicyControl, source: E9 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "schedule", ref: InvoicePastDue }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to provide clear information about the availability of the cash", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E9_3_4,"kind":"input"},{"to":E9_3_2,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E9_1_5,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E12_3_1,"kind":"input"},{"to":E13_8_5,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10804, name: "Establish policies for delinquent accounts"
// APQC PCF 8.0, element 10804, definition: "Creating a process to follow in case of a failed payment by account holders. Create rules and regulations for the account holder who has failed to make at least the minimum monthly payment by the due date."
// Ours, printed from the slots below, name: "Write the policy on customers who pay late"
// Ours, printed from the slots below, definition: "Write the policy on customers who pay late, so that every case of customers who pay late is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from receivables, which activity 9.2.3.4 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. It starts when an invoice passes its due date. It reads the receivables record. It is held to the delinquency policy and decision rights records. The finance agent performs it. It writes the policy record."
export const e9_2_4_1: Element = {
  id: "9.2.4.1", level: 4, parent: E9_2_4,
  pcf_id: 10804,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: Receivables, words: "customers who pay late" }, {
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

// APQC PCF 8.0, element 10805, name: "Analyze delinquent account balances"
// APQC PCF 8.0, element 10805, definition: "Examining balance statements of accountholders who failed to make required payments. Study or review the account details of customers' past payments when preparing negotiations policies."
// Ours, printed from the slots below, name: "Make the assessment of each overdue balance"
// Ours, printed from the slots below, definition: "Make the assessment of each overdue balance, so that whether each overdue balance is good enough is known from evidence, and something is done about it. What is looked at is stated by receivables, which activity 9.2.3.4 computes. It is held against the policy record and the invoice record. The evidence is stated by the invoice record, the payment record and the customer account record. What was found is stated by the collection decision. Who judges is stated by the activity assignments record. What is done about it is stated by the collection decision. It starts when an invoice passes its due date. It reads the receivables, invoice, payment and customer account records. It is held to the delinquency policy record. The finance agent performs it. It records the collection decision."
export const e9_2_4_2: Element = {
  id: "9.2.4.2", level: 4, parent: E9_2_4,
  pcf_id: 10805,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Receivables, words: "each overdue balance" }, {
    of: proposed({ computed: ReceivablesComputation, from: E9_2_3_4 }, TEMPLATE_DRAFT),
    against: proposed([{ record: Policy }, { record: Invoice }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Invoice }, { record: Payment }, { record: CustomerAccount }], TEMPLATE_DRAFT),
    found: proposed({ decision: CollectionDecision }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ decision: CollectionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CollectionDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Receivables, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DelinquencyPolicyControl, source: E9_2_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10806, name: "Correspond/Negotiate with delinquent accounts"
// APQC PCF 8.0, element 10806, definition: "Determine ways for customers in default to repay debts (e.g., allowing more time or discounts)."
// Ours, printed from the slots below, name: "Negotiate the agreement on how a late customer will pay what is owed"
// Ours, printed from the slots below, definition: "Negotiate the agreement on how a late customer will pay what is owed, so that each side knows what it promised about how a late customer will pay what is owed, and can hold the other to it. Who is bound is stated by the customer account record. What each side must do is stated by the collection decision. It binds the business only once signed by nothing, because no record holds a signed agreement on paying late. When it starts and ends is stated by the invoice record. Whether it is kept is seen from the payment record. What follows when it is not kept is stated by the policy record and a recovery request that activity 9.2.4.6 raises. It starts when an invoice passes its due date. It reads the receivables, invoice and customer account records. It is held to the delinquency policy record. The founder performs it. It records the collection decision."
export const e9_2_4_3: Element = {
  id: "9.2.4.3", level: 4, parent: E9_2_4,
  pcf_id: 10806,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("negotiate", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AgreementTemplate, { of: CustomerAccount, words: "how a late customer will pay what is owed" }, {
    parties: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    promises: proposed({ decision: CollectionDecision }, TEMPLATE_DRAFT),
    signed: proposed({ none: "no record holds a signed agreement on paying late" }, TEMPLATE_DRAFT),
    term: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    kept: proposed({ record: Payment }, TEMPLATE_DRAFT),
    broken: proposed([{ record: Policy }, { request: RecoveryRequest, raised_by: E9_2_4_6 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CollectionDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Receivables, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DelinquencyPolicyControl, source: E9_2_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10807, name: "Discuss account resolution with internal parties"
// APQC PCF 8.0, element 10807, definition: "Determining rules for handling accounts. Discuss and plan with internal parties (department heads, managers, and senior management) about rules to follow in coming months."
// Ours, printed from the slots below, name: "Gather the feedback on a late account from colleagues who know the customer"
// Ours, printed from the slots below, definition: "Gather the feedback on a late account from colleagues who know the customer, so that what people think of a late account from colleagues who know the customer changes what the business does next. Who gave it is stated by nothing, because no record says which colleague was asked about a late account. What it is about is stated by the customer account record and receivables, which activity 9.2.3.4 computes. What they said is stated by nothing, because no record holds what each colleague said. What it adds up to is stated by the collection decision. What was done with it is stated by the collection decision. It starts when an invoice passes its due date. It reads the receivables and customer account records. It is held to the delinquency policy record. The finance agent performs it. It records the collection decision."
export const e9_2_4_4: Element = {
  id: "9.2.4.4", level: 4, parent: E9_2_4,
  pcf_id: 10807,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.51), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: CustomerAccount, words: "a late account from colleagues who know the customer" }, {
    from: proposed({ none: "no record says which colleague was asked about a late account" }, TEMPLATE_DRAFT),
    about: proposed([{ record: CustomerAccount }, { computed: ReceivablesComputation, from: E9_2_3_4 }], TEMPLATE_DRAFT),
    says: proposed({ none: "no record holds what each colleague said" }, TEMPLATE_DRAFT),
    means: proposed({ decision: CollectionDecision }, TEMPLATE_DRAFT),
    answer: proposed({ decision: CollectionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CollectionDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Receivables, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DelinquencyPolicyControl, source: E9_2_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10808, name: "Process adjustments/write off balances"
// APQC PCF 8.0, element 10808, definition: "Maintaining reserves for write-offs and adjustments. Adjust or write off certain expenses and losses."
// Ours, printed from the slots below, name: "Adjust the accounts for customer debt that is lowered or written off"
// Ours, printed from the slots below, definition: "Adjust the accounts for customer debt that is lowered or written off, so that what came in and went out for customer debt that is lowered or written off can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is trial balance, which activity 9.3.2.8 computes. It is agreed with the collection decision and the invoice record. When it is closed is stated by nothing, because no record says when a period is closed to new entries. Who may post to it is stated by the permission record and the decision rights record. It starts when the collection decision is taken. It reads the collection, receivables and invoice records. It is held to the delinquency policy and decision rights records. The finance agent performs it. It writes the journal entry record."
export const e9_2_4_5: Element = {
  id: "9.2.4.5", level: 4, parent: E9_2_4,
  pcf_id: 10808,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("adjust", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: Receivables, words: "customer debt that is lowered or written off" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    balance: proposed({ computed: TrialBalanceComputation, from: E9_3_2_8 }, TEMPLATE_DRAFT),
    proof: proposed([{ decision: CollectionDecision }, { record: Invoice }], TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when a period is closed to new entries" }, TEMPLATE_DRAFT),
    keeper: proposed([{ record: Permission }, { record: DecisionRights }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CollectionDecision, place: "inside" },
    { record: Receivables, place: "inside" },
    { record: Invoice, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DelinquencyPolicyControl, source: E9_2_4 },
    { ref: DecisionRights, source: E9_2_4 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 14007, name: "Perform recovery workout"
// APQC PCF 8.0, element 14007, definition: "Renegotiating the terms of a loan agreement in order to recoup money from a default account."
// Ours, printed from the slots below, name: "Raise each request for legal help to recover money a customer will not pay"
// Ours, printed from the slots below, definition: "Raise each request for legal help to recover money a customer will not pay, so that whoever asks for legal help to recover money a customer will not pay gets a fair answer in time. Who asks is stated by a recovery request that activity 9.2.4.6 raises. What is asked is stated by a recovery request that activity 9.2.4.6 raises. What entitles them to it is stated by the collection decision and the policy record. Who may answer it is stated by the element owners record. By when it is answered is stated by nothing, because no record gives this request a date to be answered by. The answer, and why, is stated by the legal matter record. It starts when the collection decision is taken. It reads the collection, receivables, invoice and customer account records. It is held to the delinquency policy record. The finance agent performs it. It raises a recovery request."
export const e9_2_4_6: Element = {
  id: "9.2.4.6", level: 4, parent: E9_2_4,
  pcf_id: 14007,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("raise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: LegalMatter, words: "legal help to recover money a customer will not pay" }, {
    asker: proposed({ request: RecoveryRequest, raised_by: E9_2_4_6 }, TEMPLATE_DRAFT),
    asked: proposed({ request: RecoveryRequest, raised_by: E9_2_4_6 }, TEMPLATE_DRAFT),
    entitled: proposed([{ decision: CollectionDecision }, { record: Policy }], TEMPLATE_DRAFT),
    answered_by: proposed({ record: ElementOwners }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record gives this request a date to be answered by" }, TEMPLATE_DRAFT),
    answer: proposed({ record: LegalMatter }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RecoveryRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CollectionDecision, place: "inside" },
    { record: Receivables, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DelinquencyPolicyControl, source: E9_2_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("recoup money from a default account", DEFINITION_CUE, 0.96, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 14008, name: "Manage default accounts"
// APQC PCF 8.0, element 14008, definition: "Managing accounts that have not met the requirements agreed upon to pay off outstanding debts."
// Ours, printed from the slots below, name: "Make the decision about a customer who broke an agreement to pay"
// Ours, printed from the slots below, definition: "Make the decision about a customer who broke an agreement to pay, so that the choice about a customer who broke an agreement to pay is made once, by the one who may make it, for reasons that can be read later. The question is stated by the collection decision. What could be chosen is stated by the collection decision. The options are judged by the policy record. What is known about each option is stated by receivables, which activity 9.2.3.4 computes and the payment record. Who may decide is stated by the decision rights record. What follows from it is stated by a recovery request that activity 9.2.4.6 raises and the journal entry record. It starts when an invoice passes its due date. It reads the receivables, invoice, payment and customer account records. It is held to the delinquency policy and decision rights records. The founder performs it. It records the collection decision."
export const e9_2_4_7: Element = {
  id: "9.2.4.7", level: 4, parent: E9_2_4,
  pcf_id: 14008,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: CustomerAccount, words: "a customer who broke an agreement to pay" }, {
    question: proposed({ decision: CollectionDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: CollectionDecision }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Policy }, TEMPLATE_DRAFT),
    evidence: proposed([{ computed: ReceivablesComputation, from: E9_2_3_4 }, { record: Payment }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ request: RecoveryRequest, raised_by: E9_2_4_6 }, { record: JournalEntry }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CollectionDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Receivables, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DelinquencyPolicyControl, source: E9_2_4 },
    { ref: DecisionRights, source: E9_2_4 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
