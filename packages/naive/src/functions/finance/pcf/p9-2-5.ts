// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E9, E9_2, E9_2_5, E9_2_5_3, E9_3_2_8, E9_3_4 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { DecisionTemplate, FeedbackTemplate, LedgerAccountTemplate, PolicyTemplate, ProcessTemplate, RequestTemplate, TransactionTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { ElementOwners } from "../../../records/types/element-owners.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { ServiceOffer } from "../../../records/types/service-offer.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const TrialBalanceComputation = owed("trial-balance", "computation", "a computation with no module yet");
const AdjustmentsPolicyControl = owed("adjustments-policy", "control", "a rule the function views name, with no module yet", "adjustments policy");
const AdjustmentDecision = owed("adjustment", "decision", "a decision kind with no module yet", "adjustment");
const CustomerAccount = owed("customer-account", "record-type", "the function views name it; its schema is not built");
const AnswerCustomerRequest = owed("answer-customer", "request", "a request kind with no module yet", "answer customer");
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const InvoiceDisputed = owed("invoice-disputed", "trigger", "an event with no module yet", "a customer disputes an invoice");
const InvoiceShortPaid = owed("invoice-short-paid", "trigger", "an event with no module yet", "a customer short-pays an invoice");

// APQC PCF 8.0, element 10746, name: "Manage and process adjustments/deductions"
// APQC PCF 8.0, element 10746, definition: "Creating and providing funds for necessary adjustments and deductions, including all expenses that were required for the business at certain point in time."
// Ours, printed from the slots below, name: "Run the process for settling amounts customers dispute or take off a bill"
// Ours, printed from the slots below, definition: "Run the process for settling amounts customers dispute or take off a bill, so that settling amounts customers dispute or take off a bill comes out the same way each time, whoever does the work. What starts it is stated by the payment record and the support case record. What it takes in is stated by the invoice record, the payment record and the support case record. The steps are stated by the process record. The rules it is held to are stated by the policy record. What comes out is stated by the invoice record and the journal entry record. Whether it goes right is seen from the support case record. Who answers for it is stated by the process record and the element owners record. It starts when a customer short-pays an invoice or a customer disputes an invoice. It reads the invoice, payment, support case, service offer, product and customer account records. It is held to the adjustments policy record. The finance agent performs it. It writes the invoice, policy and journal entry records. It records the adjustment decision. It raises a request to answer customer."
export const e9_2_5: Element = {
  id: "9.2.5", level: 3, parent: E9_2,
  pcf_id: 10746,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.35), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Invoice, words: "settling amounts customers dispute or take off a bill" }, {
    start: proposed([{ record: Payment }, { record: SupportCase }], TEMPLATE_DRAFT),
    uses: proposed([{ record: Invoice }, { record: Payment }, { record: SupportCase }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    result: proposed([{ record: Invoice }, { record: JournalEntry }], TEMPLATE_DRAFT),
    watched: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    owner: proposed([{ record: Process }, { record: ElementOwners }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Invoice, type: "stored", place: "inside" },
    { record: AdjustmentDecision, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: JournalEntry, type: "stored", place: "inside" },
    { record: AnswerCustomerRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: Product, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: AdjustmentsPolicyControl, source: E9 }], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: InvoiceShortPaid },
    { kind: "event", ref: InvoiceDisputed },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_3_4,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};

// APQC PCF 8.0, element 10809, name: "Establish policies/procedures for adjustments"
// APQC PCF 8.0, element 10809, definition: "Creating guidelines to follow in case of adjustments to business processes."
// Ours, printed from the slots below, name: "Write the policy on lowering or correcting a bill"
// Ours, printed from the slots below, definition: "Write the policy on lowering or correcting a bill, so that every case of lowering or correcting a bill is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from the invoice record and the adjustment decision. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. Its other object is the process for lowering or correcting a bill, so that lowering or correcting a bill comes out the same way each time, whoever does the work. What starts it is stated by the process record. What it takes in is stated by the invoice record and the support case record. The steps are stated by the process record. The rules it is held to are stated by the policy record. What comes out is stated by the invoice record and the journal entry record. Whether it goes right is seen from the process record. Who answers for it is stated by the process record. It starts when a customer short-pays an invoice or a customer disputes an invoice. It reads the invoice and support case records. It is held to the adjustments policy record. The finance agent performs it. It writes the policy record."
export const e9_2_5_1: Element = {
  id: "9.2.5.1", level: 4, parent: E9_2_5,
  pcf_id: 10809,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: Invoice, words: "lowering or correcting a bill" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed([{ record: Invoice }, { decision: AdjustmentDecision }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ProcessTemplate, { of: Invoice, words: "lowering or correcting a bill" }, {
      start: proposed({ record: Process }, TEMPLATE_DRAFT),
      uses: proposed([{ record: Invoice }, { record: SupportCase }], TEMPLATE_DRAFT),
      steps: proposed({ record: Process }, TEMPLATE_DRAFT),
      rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
      result: proposed([{ record: Invoice }, { record: JournalEntry }], TEMPLATE_DRAFT),
      watched: proposed({ record: Process }, TEMPLATE_DRAFT),
      owner: proposed({ record: Process }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10810, name: "Analyze adjustments"
// APQC PCF 8.0, element 10810, definition: "Checking changes made in accounts during the year. Examine the alterations made in final accounts to rectify errors/omissions."
// Ours, printed from the slots below, name: "Make the decision about an amount a customer disputes or holds back"
// Ours, printed from the slots below, definition: "Make the decision about an amount a customer disputes or holds back, so that the choice about an amount a customer disputes or holds back is made once, by the one who may make it, for reasons that can be read later. The question is stated by the adjustment decision. What could be chosen is stated by the adjustment decision. The options are judged by the policy record. What is known about each option is stated by the invoice record, the payment record and the support case record. Who may decide is stated by the decision rights record. What follows from it is stated by the invoice record and the journal entry record. It starts when a customer short-pays an invoice or a customer disputes an invoice. It reads the invoice, payment, support case, service offer, product and customer account records. It is held to the adjustments policy record. The founder performs it. It records the adjustment decision."
export const e9_2_5_2: Element = {
  id: "9.2.5.2", level: 4, parent: E9_2_5,
  pcf_id: 10810,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.52), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Invoice, words: "an amount a customer disputes or holds back" }, {
    question: proposed({ decision: AdjustmentDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: AdjustmentDecision }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Policy }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Invoice }, { record: Payment }, { record: SupportCase }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ record: Invoice }, { record: JournalEntry }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: AdjustmentDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: Product, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: AdjustmentsPolicyControl, source: E9_2_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to rectify errors / omissions", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10811, name: "Correspond/Negotiate with customer"
// APQC PCF 8.0, element 10811, definition: "Providing suitable offers to customers. Present different offers (e.g., discounts) available for customers or buyers."
// Ours, printed from the slots below, name: "Raise each request for an answer to a customer who disputes a bill"
// Ours, printed from the slots below, definition: "Raise each request for an answer to a customer who disputes a bill, so that whoever asks for an answer to a customer who disputes a bill gets a fair answer in time. Who asks is stated by a request to answer customer that activity 9.2.5.3 raises. What is asked is stated by a request to answer customer that activity 9.2.5.3 raises. What entitles them to it is stated by the adjustment decision. Who may answer it is stated by the element owners record. By when it is answered is stated by nothing, because no record gives this request a date to be answered by. The answer, and why, is stated by the support case record. It starts when the adjustment decision is taken. It reads the adjustment, invoice, support case and customer account records. It is held to the adjustments policy record. The finance agent performs it. It raises a request to answer customer."
export const e9_2_5_3: Element = {
  id: "9.2.5.3", level: 4, parent: E9_2_5,
  pcf_id: 10811,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("raise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: SupportCase, words: "an answer to a customer who disputes a bill" }, {
    asker: proposed({ request: AnswerCustomerRequest, raised_by: E9_2_5_3 }, TEMPLATE_DRAFT),
    asked: proposed({ request: AnswerCustomerRequest, raised_by: E9_2_5_3 }, TEMPLATE_DRAFT),
    entitled: proposed({ decision: AdjustmentDecision }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: ElementOwners }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record gives this request a date to be answered by" }, TEMPLATE_DRAFT),
    answer: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: AnswerCustomerRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: AdjustmentDecision, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: AdjustmentsPolicyControl, source: E9_2_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10812, name: "Discuss resolution with internal parties"
// APQC PCF 8.0, element 10812, definition: "Discussing and planning with internal parties (department heads, managers, and senior management) about rules to follow in coming months."
// Ours, printed from the slots below, name: "Gather the feedback on a disputed bill from colleagues who sold or delivered"
// Ours, printed from the slots below, definition: "Gather the feedback on a disputed bill from colleagues who sold or delivered, so that what people think of a disputed bill from colleagues who sold or delivered changes what the business does next. Who gave it is stated by nothing, because no record says which colleague was asked about a disputed bill. What it is about is stated by the invoice record and the support case record. What they said is stated by the adjustment decision. What it adds up to is stated by the adjustment decision. What was done with it is stated by the adjustment decision. It starts when a customer short-pays an invoice or a customer disputes an invoice. It reads the invoice, support case and customer account records. It is held to the adjustments policy record. The finance agent performs it. It records the adjustment decision."
export const e9_2_5_4: Element = {
  id: "9.2.5.4", level: 4, parent: E9_2_5,
  pcf_id: 10812,
  verb: { generic: proposed("combine", TEMPLATE_DRAFT), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: SupportCase, words: "a disputed bill from colleagues who sold or delivered" }, {
    from: proposed({ none: "no record says which colleague was asked about a disputed bill" }, TEMPLATE_DRAFT),
    about: proposed([{ record: Invoice }, { record: SupportCase }], TEMPLATE_DRAFT),
    says: proposed({ decision: AdjustmentDecision }, TEMPLATE_DRAFT),
    means: proposed({ decision: AdjustmentDecision }, TEMPLATE_DRAFT),
    answer: proposed({ decision: AdjustmentDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: AdjustmentDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10813, name: "Prepare chargeback invoices"
// APQC PCF 8.0, element 10813, definition: "Creating a mechanism for consumer protection in case of a higher price charged. When a supplier sells a product at a higher price to the distributor than the price they have set with the end user, submit a chargeback to the supplier to recover the money lost in the transaction."
// Ours, printed from the slots below, name: "Draw up each transaction for a credit note or a chargeback on a disputed bill"
// Ours, printed from the slots below, definition: "Draw up each transaction for a credit note or a chargeback on a disputed bill, so that the money for a credit note or a chargeback on a disputed bill moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the invoice record. How much is stated by the invoice record. What entitles it is stated by the adjustment decision. When it is due, and when it moved, is stated by the invoice record. It is approved only by the decision rights record. Where it is booked is stated by the journal entry record. It starts when the adjustment decision is taken. It reads the adjustment, invoice, product and service offer records. It is held to the adjustments policy record. The finance agent performs it. It writes the invoice record."
export const e9_2_5_5: Element = {
  id: "9.2.5.5", level: 4, parent: E9_2_5,
  pcf_id: 10813,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: Invoice, words: "a credit note or a chargeback on a disputed bill" }, {
    parties: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    amount: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    reason: proposed({ decision: AdjustmentDecision }, TEMPLATE_DRAFT),
    date: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    booked: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Invoice, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: AdjustmentDecision, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: AdjustmentsPolicyControl, source: E9_2_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10814, name: "Process related entries"
// APQC PCF 8.0, element 10814, definition: "Recording business transactions as they occur in order to provide a balanced accounts for financial reporting."
// Ours, printed from the slots below, name: "Post to the accounts for money taken off customers' bills"
// Ours, printed from the slots below, definition: "Post to the accounts for money taken off customers' bills, so that what came in and went out for money taken off customers' bills can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is trial balance, which activity 9.3.2.8 computes. It is agreed with the adjustment decision and the invoice record. When it is closed is stated by nothing, because no record says when a period is closed to new entries. Who may post to it is stated by the permission record. It starts when the adjustment decision is taken or the invoice record is written. It reads the adjustment, invoice and payment records. It is held to the adjustments policy record. The finance agent performs it. It writes the journal entry record."
export const e9_2_5_6: Element = {
  id: "9.2.5.6", level: 4, parent: E9_2_5,
  pcf_id: 10814,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("post to", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: Invoice, words: "money taken off customers' bills" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    balance: proposed({ computed: TrialBalanceComputation, from: E9_3_2_8 }, TEMPLATE_DRAFT),
    proof: proposed([{ decision: AdjustmentDecision }, { record: Invoice }], TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when a period is closed to new entries" }, TEMPLATE_DRAFT),
    keeper: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: AdjustmentDecision, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("provide a balanced accounts for financial reporting", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
