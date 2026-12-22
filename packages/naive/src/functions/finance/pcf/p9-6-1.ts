// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E9_1_5, E9_3_2, E9_3_2_8, E9_3_4, E9_6, E9_6_1, E9_6_1_2, E9_6_1_7, E9_7_2 } from "./handles.ts";
import { E13_7_3, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { E12_3_1 } from "../../external-relationships/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, ChangeTemplate, DecisionTemplate, InformationTemplate, IssueTemplate, LedgerAccountTemplate, RequestTemplate, TaxTemplate, TransactionTemplate } from "../../metamodel/head-nouns.ts";
import { Audit } from "../../../records/types/audit.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { ControlTest } from "../../../records/types/control-test.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { Interaction } from "../../../records/types/interaction.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { MoneyAccount } from "../../../records/types/money-account.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { TaxRegistration } from "../../../records/types/tax-registration.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const PayablesComputation = owed("payables", "computation", "a computation with no module yet");
const TrialBalanceComputation = owed("trial-balance", "computation", "a computation with no module yet");
const TaxReturnDocument = owed("tax-return", "document-kind", "a document kind with no module yet", "tax return");
const Payables = owed("payables", "record-type", "a derived record type with no module yet");
const EInvoicingRequest = owed("e-invoicing", "request", "a request kind with no module yet", "connect a supplier's e-invoicing");
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const BillArrived = owed("bill-arrived", "trigger", "an event with no module yet", "a bill arrives");
const BillDue = owed("bill-due", "trigger", "a schedule with no module yet", "a bill falls due");

// APQC PCF 8.0, element 10756, name: "Process accounts payable (AP)"
// APQC PCF 8.0, element 10756, definition: "Processing payments of operating expenses and other supplier charges. This includes the development of policies and procedures around processing of accounts payable and all operations. This process is often supported by key technology enablers."
// Ours, printed from the slots below, name: "Settle each transaction for the bills suppliers send"
// Ours, printed from the slots below, definition: "Settle each transaction for the bills suppliers send, so that the money for the bills suppliers send moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the invoice record. How much is stated by the invoice record. What entitles it is stated by the purchase order record and the invoice record. When it is due, and when it moved, is stated by the invoice record and the payment record. It is approved only by the decision rights record and the delegation record. Where it is booked is stated by the journal entry record. It starts when a bill arrives or a bill falls due. It reads the supplier, purchase order, invoice, money account, spend register, tax registration and connection records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the payment, invoice and journal entry records. It raises a request to connect a supplier's e-invoicing. It computes payables."
export const e9_6_1: Element = {
  id: "9.6.1", level: 3, parent: E9_6,
  pcf_id: 10756,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.54), content: proposed("settle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: Invoice, words: "the bills suppliers send" }, {
    parties: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    amount: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    reason: proposed([{ record: PurchaseOrder }, { record: Invoice }], TEMPLATE_DRAFT),
    date: proposed([{ record: Invoice }, { record: Payment }], TEMPLATE_DRAFT),
    approved_by: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
    booked: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Payment, type: "stored", place: "inside" },
    { record: Invoice, type: "stored", place: "inside" },
    { record: JournalEntry, type: "stored", place: "inside" },
    { record: Payables, type: "computed", place: "inside", by: PayablesComputation },
    { record: EInvoicingRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Supplier, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: MoneyAccount, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: TaxRegistration, place: "inside" },
    { record: Connection, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: Delegation, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: BillArrived },
    { kind: "schedule", ref: BillDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_3_2,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E12_3_1,"kind":"input"},{"to":E9_1_5,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E9_7_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10869, name: "Verify AP pay file with purchase order vendor master file"
// APQC PCF 8.0, element 10869, definition: "Matching records of bills to be paid with accounts. Check accounts payable entries with vendor's account for every payment made."
// Ours, printed from the slots below, name: "Make the assessment of the match between a bill, its order and its supplier"
// Ours, printed from the slots below, definition: "Make the assessment of the match between a bill, its order and its supplier, so that whether the match between a bill, its order and its supplier is good enough is known from evidence, and something is done about it. What is looked at is stated by the invoice record. It is held against the purchase order record and the supplier record. The evidence is stated by the invoice record. What was found is stated by the invoice record. Who judges is stated by the process record. What is done about it is stated by the invoice record. It starts when a bill arrives or a bill falls due. It reads the supplier, purchase order and invoice records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the invoice record."
export const e9_6_1_1: Element = {
  id: "9.6.1.1", level: 4, parent: E9_6_1,
  pcf_id: 10869,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Invoice, words: "the match between a bill, its order and its supplier" }, {
    of: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    against: proposed([{ record: PurchaseOrder }, { record: Supplier }], TEMPLATE_DRAFT),
    evidence: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    found: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    by: proposed({ record: Process }, TEMPLATE_DRAFT),
    next: proposed({ record: Invoice }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Invoice, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Supplier, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Invoice, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10870, name: "Maintain/Manage electronic commerce"
// APQC PCF 8.0, element 10870, definition: "Tracking all online transactions."
// Ours, printed from the slots below, name: "Raise each request for a link that brings suppliers' bills in electronically"
// Ours, printed from the slots below, definition: "Raise each request for a link that brings suppliers' bills in electronically, so that whoever asks for a link that brings suppliers' bills in electronically gets a fair answer in time. Who asks is stated by a request to connect a supplier's e-invoicing that activity 9.6.1.2 raises. What is asked is stated by a request to connect a supplier's e-invoicing that activity 9.6.1.2 raises. What entitles them to it is stated by a request to connect a supplier's e-invoicing that activity 9.6.1.2 raises. Who may answer it is stated by nothing, because a request names what it wants and not the person who answers it. By when it is answered is stated by nothing, because a request has no field for when an answer is needed. The answer, and why, is stated by a request to connect a supplier's e-invoicing that activity 9.6.1.2 raises and the connection record. It starts when a bill arrives or a bill falls due. It reads the supplier and connection records. It is held to the decision rights and delegation records. The finance agent performs it. It raises a request to connect a supplier's e-invoicing."
export const e9_6_1_2: Element = {
  id: "9.6.1.2", level: 4, parent: E9_6_1,
  pcf_id: 10870,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.64), content: proposed("raise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: Connection, words: "a link that brings suppliers' bills in electronically" }, {
    asker: proposed({ request: EInvoicingRequest, raised_by: E9_6_1_2 }, TEMPLATE_DRAFT),
    asked: proposed({ request: EInvoicingRequest, raised_by: E9_6_1_2 }, TEMPLATE_DRAFT),
    entitled: proposed({ request: EInvoicingRequest, raised_by: E9_6_1_2 }, TEMPLATE_DRAFT),
    answered_by: proposed({ none: "a request names what it wants and not the person who answers it" }, TEMPLATE_DRAFT),
    due: proposed({ none: "a request has no field for when an answer is needed" }, TEMPLATE_DRAFT),
    answer: proposed([{ request: EInvoicingRequest, raised_by: E9_6_1_2 }, { record: Connection }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: EInvoicingRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Supplier, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10871, name: "Audit invoices and key data in AP system"
// APQC PCF 8.0, element 10871, definition: "Monitoring and evaluating bills registered in accounts books. Check all invoices. Maintain records."
// Ours, printed from the slots below, name: "Make the assessment of a bill already on the books"
// Ours, printed from the slots below, definition: "Make the assessment of a bill already on the books, so that whether a bill already on the books is good enough is known from evidence, and something is done about it. What is looked at is stated by the invoice record. It is held against the supplier record and the spend register record. The evidence is stated by the invoice record. What was found is stated by the invoice record. Who judges is stated by the process record. What is done about it is stated by the invoice record. It starts when a bill arrives or a bill falls due. It reads the invoice, supplier and spend register records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the invoice record."
export const e9_6_1_3: Element = {
  id: "9.6.1.3", level: 4, parent: E9_6_1,
  pcf_id: 10871,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.49), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Invoice, words: "a bill already on the books" }, {
    of: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    against: proposed([{ record: Supplier }, { record: SpendRegister }], TEMPLATE_DRAFT),
    evidence: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    found: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    by: proposed({ record: Process }, TEMPLATE_DRAFT),
    next: proposed({ record: Invoice }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Invoice, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10872, name: "Approve payments"
// APQC PCF 8.0, element 10872, definition: "Processing payments for products/services."
// Ours, printed from the slots below, name: "Make the decision about paying a supplier's bill that is due"
// Ours, printed from the slots below, definition: "Make the decision about paying a supplier's bill that is due, so that the choice about paying a supplier's bill that is due is made once, by the one who may make it, for reasons that can be read later. The question is stated by the payment record. What could be chosen is stated by the payment record. The options are judged by the purchase order record and the invoice record. What is known about each option is stated by payables, which activity 9.6.1.7 computes and the money account record. Who may decide is stated by the decision rights record and the delegation record. What follows from it is stated by the payment record. It starts when the invoice record is written. It reads the invoice, payables, supplier and money account records. It is held to the decision rights and delegation records. The founder performs it. It writes the payment record."
export const e9_6_1_4: Element = {
  id: "9.6.1.4", level: 4, parent: E9_6_1,
  pcf_id: 10872,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.56), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Payment, words: "paying a supplier's bill that is due" }, {
    question: proposed({ record: Payment }, TEMPLATE_DRAFT),
    options: proposed({ record: Payment }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: PurchaseOrder }, { record: Invoice }], TEMPLATE_DRAFT),
    evidence: proposed([{ computed: PayablesComputation, from: E9_6_1_7 }, { record: MoneyAccount }], TEMPLATE_DRAFT),
    decider: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
    consequences: proposed({ record: Payment }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Payment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: Payables, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: MoneyAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E9_6_1 },
    { ref: Delegation, source: E9_6_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10873, name: "Process financial accruals and reversals"
// APQC PCF 8.0, element 10873, definition: "Handling transactions for accruals and reversals. Record transactions in the books of accounts on an accrual basis (irrespective of the actual cash flow) and reversals basis (cancel out the adjusting entries) for balancing accounts."
// Ours, printed from the slots below, name: "Post to the accounts for costs already incurred but not yet billed"
// Ours, printed from the slots below, definition: "Post to the accounts for costs already incurred but not yet billed, so that what came in and went out for costs already incurred but not yet billed can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is trial balance, which activity 9.3.2.8 computes. It is agreed with the purchase order record and the invoice record. When it is closed is stated by nothing, because no record says when a period is closed to new entries. Who may post to it is stated by nothing, because no decision right covers who may post an entry. It starts when the invoice record is written. It reads the invoice, purchase order and spend register records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the journal entry record."
export const e9_6_1_5: Element = {
  id: "9.6.1.5", level: 4, parent: E9_6_1,
  pcf_id: 10873,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.55), content: proposed("post to", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: SpendRegister, words: "costs already incurred but not yet billed" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    balance: proposed({ computed: TrialBalanceComputation, from: E9_3_2_8 }, TEMPLATE_DRAFT),
    proof: proposed([{ record: PurchaseOrder }, { record: Invoice }], TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when a period is closed to new entries" }, TEMPLATE_DRAFT),
    keeper: proposed({ none: "no decision right covers who may post an entry" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10874, name: "Process payables taxes"
// APQC PCF 8.0, element 10874, definition: "Filing the amount of taxes that a company owes as of the balance sheet date. Prepare tax returns, including the income tax filing for an individual or business entity from earnings."
// Ours, printed from the slots below, name: "Record the taxes on suppliers' bills"
// Ours, printed from the slots below, definition: "Record the taxes on suppliers' bills, so that the right tax on suppliers' bills is paid on time, and no more than is owed. Which authority it is owed to is stated by the tax registration record. What it is worked out on is stated by the invoice record. How much is owed is stated by the invoice record and the journal entry record. When it is filed and paid is stated by the tax registration record. The figure is proved by the invoice record. The return is signed only by the decision rights record. It starts when the invoice record is written. It reads the invoice and tax registration records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the journal entry record."
export const e9_6_1_6: Element = {
  id: "9.6.1.6", level: 4, parent: E9_6_1,
  pcf_id: 10874,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("record", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TaxTemplate, { of: Invoice, words: "suppliers' bills" }, {
    owed_to: proposed({ record: TaxRegistration }, TEMPLATE_DRAFT),
    base: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    amount: proposed([{ record: Invoice }, { record: JournalEntry }], TEMPLATE_DRAFT),
    due: proposed({ record: TaxRegistration }, TEMPLATE_DRAFT),
    proof: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: TaxRegistration, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10875, name: "Research/Resolve payable exceptions"
// APQC PCF 8.0, element 10875, definition: "Resolving any atypical or inconsistent situation concerning payments to be made by the organization. Address any exceptional case of accounts payable on an ad hoc basis, by seeking counsel or carrying out any necessary research."
// Ours, printed from the slots below, name: "Resolve each issue with paying a supplier's bill"
// Ours, printed from the slots below, definition: "Resolve each issue with paying a supplier's bill, so that what has gone wrong with paying a supplier's bill is put right, and does not come back. What went wrong is stated by payables, which activity 9.6.1.7 computes and the invoice record. Whom it harms, and how badly, is stated by the invoice record. Why it happened is stated by nothing, because a bill can be marked disputed but nothing on it says why. What puts it right is stated by the payment record. Who answers for it is stated by the process record. That it is over is shown by payables, which activity 9.6.1.7 computes. It starts when the invoice record is written or the payment record is written. It reads the invoice, payment, purchase order and supplier records. It is held to the decision rights and delegation records. The finance agent performs it. It computes payables."
export const e9_6_1_7: Element = {
  id: "9.6.1.7", level: 4, parent: E9_6_1,
  pcf_id: 10875,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("resolve", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(IssueTemplate, { of: Invoice, words: "paying a supplier's bill" }, {
    what: proposed([{ computed: PayablesComputation, from: E9_6_1_7 }, { record: Invoice }], TEMPLATE_DRAFT),
    harmed: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    cause: proposed({ none: "a bill can be marked disputed but nothing on it says why" }, TEMPLATE_DRAFT),
    fix: proposed({ record: Payment }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
    closed_when: proposed({ computed: PayablesComputation, from: E9_6_1_7 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Payables, type: "computed", place: "inside", by: PayablesComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10876, name: "Process payments"
// APQC PCF 8.0, element 10876, definition: "Making payments for products/services on due dates (payment cycle) decided by parties involved."
// Ours, printed from the slots below, name: "Send each transaction for a supplier's bill approved for payment"
// Ours, printed from the slots below, definition: "Send each transaction for a supplier's bill approved for payment, so that the money for a supplier's bill approved for payment moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the payment record. How much is stated by the payment record. What entitles it is stated by the invoice record. When it is due, and when it moved, is stated by the payment record. It is approved only by the decision rights record and the delegation record. Where it is booked is stated by the journal entry record. It starts when the invoice record is written. It reads the payment, invoice, money account and connection records. It is held to the decision rights and delegation records. The founder performs it. It writes the payment record."
export const e9_6_1_8: Element = {
  id: "9.6.1.8", level: 4, parent: E9_6_1,
  pcf_id: 10876,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.44), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: Payment, words: "a supplier's bill approved for payment" }, {
    parties: proposed({ record: Payment }, TEMPLATE_DRAFT),
    amount: proposed({ record: Payment }, TEMPLATE_DRAFT),
    reason: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    date: proposed({ record: Payment }, TEMPLATE_DRAFT),
    approved_by: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
    booked: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Payment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Payment, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: MoneyAccount, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E9_6_1 },
    { ref: Delegation, source: E9_6_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10877, name: "Respond to AP inquiries"
// APQC PCF 8.0, element 10877, definition: "Clarifying or address queries relating to the particulars of AP such as date, discounts, amount, and installments. Coordinate with concerned parties about the fulfillment of bills payable."
// Ours, printed from the slots below, name: "Answer each request for news of a supplier's bill or its payment"
// Ours, printed from the slots below, definition: "Answer each request for news of a supplier's bill or its payment, so that whoever asks for news of a supplier's bill or its payment gets a fair answer in time. Who asks is stated by the supplier record. What is asked is stated by the interaction record. What entitles them to it is stated by the invoice record. Who may answer it is stated by the decision rights record. By when it is answered is stated by nothing, because no record sets how soon a supplier is answered. The answer, and why, is stated by payables, which activity 9.6.1.7 computes and the payment record. It starts when the invoice record is written or the payment record is written. It reads the invoice, payment and supplier records. It is held to the decision rights and delegation records. The founder performs it. It computes payables."
export const e9_6_1_9: Element = {
  id: "9.6.1.9", level: 4, parent: E9_6_1,
  pcf_id: 10877,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("answer", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: Invoice, words: "news of a supplier's bill or its payment" }, {
    asker: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    asked: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    entitled: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record sets how soon a supplier is answered" }, TEMPLATE_DRAFT),
    answer: proposed([{ computed: PayablesComputation, from: E9_6_1_7 }, { record: Payment }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Payables, type: "computed", place: "inside", by: PayablesComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10878, name: "Retain records"
// APQC PCF 8.0, element 10878, definition: "Keeping bills of every transaction for future reference."
// Ours, printed from the slots below, name: "Keep the information about bills and payments already settled"
// Ours, printed from the slots below, definition: "Keep the information about bills and payments already settled, so that anyone who may see it can rely on what is on record about bills and payments already settled. What it says is stated by the invoice record and the payment record. Where it comes from is stated by the supplier record and the connection record. What it is used for is stated by the audit record and the tax return record. That it is right is shown by the control test record. Who may see and change it is stated by nothing, because no record says who may read or change a settled bill. How long it is kept is stated by nothing, because neither the bill nor the payment record has a field for how long it is kept. It starts when a bill arrives or a bill falls due. It reads the invoice and payment records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the invoice and payment records."
export const e9_6_1_10: Element = {
  id: "9.6.1.10", level: 4, parent: E9_6_1,
  pcf_id: 10878,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Invoice, words: "bills and payments already settled" }, {
    holds: proposed([{ record: Invoice }, { record: Payment }], TEMPLATE_DRAFT),
    source: proposed([{ record: Supplier }, { record: Connection }], TEMPLATE_DRAFT),
    used_for: proposed([{ record: Audit }, { record: TaxReturnDocument }], TEMPLATE_DRAFT),
    correct: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    access: proposed({ none: "no record says who may read or change a settled bill" }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "neither the bill nor the payment record has a field for how long it is kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Invoice, type: "stored", place: "inside" },
    { record: Payment, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10879, name: "Adjust accounting records"
// APQC PCF 8.0, element 10879, definition: "Rectifying for alterations occurred in accounts while recording."
// Ours, printed from the slots below, name: "Make each change to a ledger entry for a bill or payment that was posted wrong"
// Ours, printed from the slots below, definition: "Make each change to a ledger entry for a bill or payment that was posted wrong, so that a ledger entry for a bill or payment that was posted wrong is altered on purpose, and what depended on the old way still works. What is altered is stated by the journal entry record. Why it is made is stated by the journal entry record. Whom and what it touches is stated by the ledger account record, the invoice record and the payment record. What could go wrong is stated by nothing, because no record says what a correction could upset. How it is undone is stated by the journal entry record. It is approved by nothing, because no decision right covers correcting an entry. That it took hold is shown by trial balance, which activity 9.3.2.8 computes. It starts when the invoice record is written or the payment record is written. It reads the journal entry, invoice and payment records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the journal entry record."
export const e9_6_1_11: Element = {
  id: "9.6.1.11", level: 4, parent: E9_6_1,
  pcf_id: 10879,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: JournalEntry, words: "a ledger entry for a bill or payment that was posted wrong" }, {
    from_to: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    reason: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    touches: proposed([{ record: LedgerAccount }, { record: Invoice }, { record: Payment }], TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what a correction could upset" }, TEMPLATE_DRAFT),
    back: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    approved_by: proposed({ none: "no decision right covers correcting an entry" }, TEMPLATE_DRAFT),
    done: proposed({ computed: TrialBalanceComputation, from: E9_3_2_8 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
