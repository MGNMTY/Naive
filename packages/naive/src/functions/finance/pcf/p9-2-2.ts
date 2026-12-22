// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E9_1_5, E9_2, E9_2_2, E9_2_2_1, E9_2_3, E9_2_3_4, E9_2_4, E9_3_2, E9_3_4, E9_9_1 } from "./handles.ts";
import { E13_6_6, E13_7_3, E13_8_5, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { E3_1_1, E3_3_5 } from "../../marketing-and-sales/pcf/handles.ts";
import { E11_2_2 } from "../../risk-and-compliance/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CommunicationTemplate, IssueTemplate, LedgerAccountTemplate, ProcessTemplate, RequestTemplate, TransactionTemplate } from "../../metamodel/head-nouns.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { ElementOwners } from "../../../records/types/element-owners.record.ts";
import { ExchangeRate } from "../../../records/types/exchange-rate.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { Opportunity } from "../../../records/types/opportunity.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { ServiceEngagement } from "../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../records/types/service-offer.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { TaxRegistration } from "../../../records/types/tax-registration.record.ts";
import { Venture } from "../../../records/types/venture.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ReceivablesComputation = owed("receivables", "computation", "a computation with no module yet");
const CustomerAccount = owed("customer-account", "record-type", "the function views name it; its schema is not built");
const FixBillingDataRequest = owed("fix-billing-data", "request", "a request kind with no module yet", "fix billing data");
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const BillingPeriodEnded = owed("billing-period-ended", "trigger", "a schedule with no module yet", "a billing period ends");
const BillingQuestionAsked = owed("billing-question-asked", "trigger", "a request with no module yet", "a customer asks a question about a bill");
const SaleWon = owed("sale-won", "trigger", "an event with no module yet", "a sale is won");
const ServiceMilestoneAccepted = owed("service-milestone-accepted", "trigger", "an event with no module yet", "a service milestone is accepted");

// APQC PCF 8.0, element 10743, name: "Invoice customer"
// APQC PCF 8.0, element 10743, definition: "Preparing detailed reports of customer purchases. Prepare a commercial document between the seller and customer with details about transaction. Detail the quantity purchased, price of products/services, date, parties involved, unique invoice number, and tax information."
// Ours, printed from the slots below, name: "Run the process for billing customers"
// Ours, printed from the slots below, definition: "Run the process for billing customers, so that billing customers comes out the same way each time, whoever does the work. What starts it is stated by the opportunity record and the service engagement record. What it takes in is stated by the customer account record, the product record, the service offer record, the tax registration record and the exchange rate record. The steps are stated by the process record. The rules it is held to are stated by nothing, because the design names no policy that billing is held to. What comes out is stated by the invoice record and the journal entry record. Whether it goes right is seen from the support case record and the invoice record. Who answers for it is stated by the process record and the element owners record. It starts when a sale is won, a service milestone is accepted or a billing period ends. It reads the product, service offer, service engagement, support case, ledger account, tax registration, exchange rate and customer account records. The finance agent performs it. It writes the invoice and journal entry records. It raises a request to fix billing data."
export const e9_2_2: Element = {
  id: "9.2.2", level: 3, parent: E9_2,
  pcf_id: 10743,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Invoice, words: "billing customers" }, {
    start: proposed([{ record: Opportunity }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    uses: proposed([{ record: CustomerAccount }, { record: Product }, { record: ServiceOffer }, { record: TaxRegistration }, { record: ExchangeRate }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed({ none: "the design names no policy that billing is held to" }, TEMPLATE_DRAFT),
    result: proposed([{ record: Invoice }, { record: JournalEntry }], TEMPLATE_DRAFT),
    watched: proposed([{ record: SupportCase }, { record: Invoice }], TEMPLATE_DRAFT),
    owner: proposed([{ record: Process }, { record: ElementOwners }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Invoice, type: "stored", place: "inside" },
    { record: JournalEntry, type: "stored", place: "inside" },
    { record: FixBillingDataRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: TaxRegistration, place: "inside" },
    { record: ExchangeRate, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: SaleWon },
    { kind: "event", ref: ServiceMilestoneAccepted },
    { kind: "schedule", ref: BillingPeriodEnded },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_2_3,"kind":"input"},{"to":E9_3_2,"kind":"input"},{"to":E9_1_5,"kind":"input"},{"to":E9_2_4,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E11_2_2,"kind":"input"},{"to":E13_6_6,"kind":"input"},{"to":E9_9_1,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E3_1_1,"kind":"input"},{"to":E3_3_5,"kind":"input"},{"to":E13_7_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10794, name: "Maintain customer/product master files"
// APQC PCF 8.0, element 10794, definition: "Creating and updating a record of customers and the products being purchased by them in a database. This process element requires the organization to maintain a database of customers and their purchases. Such a master-file can be used to ensure customer touch point, enhance customer satisfaction, explore cross selling opportunities, and identify future trends. This database will include several particulars about the personal details of the organization's customers and a tracking of the products being sold."
// Ours, printed from the slots below, name: "Raise each request for a correction to customer or product details that bills rely on"
// Ours, printed from the slots below, definition: "Raise each request for a correction to customer or product details that bills rely on, so that whoever asks for a correction to customer or product details that bills rely on gets a fair answer in time. Who asks is stated by a request to fix billing data that activity 9.2.2.1 raises. What is asked is stated by a request to fix billing data that activity 9.2.2.1 raises. What entitles them to it is stated by nothing, because no record says what must be true of the details before a bill is made. Who may answer it is stated by the element owners record. By when it is answered is stated by nothing, because no record gives this request a date to be answered by. The answer, and why, is stated by the customer account record, the product record and the service offer record. It starts when a sale is won, a service milestone is accepted or a billing period ends. It reads the customer account, product and service offer records. The finance agent performs it. It raises a request to fix billing data."
export const e9_2_2_1: Element = {
  id: "9.2.2.1", level: 4, parent: E9_2_2,
  pcf_id: 10794,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("raise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: CustomerAccount, words: "a correction to customer or product details that bills rely on" }, {
    asker: proposed({ request: FixBillingDataRequest, raised_by: E9_2_2_1 }, TEMPLATE_DRAFT),
    asked: proposed({ request: FixBillingDataRequest, raised_by: E9_2_2_1 }, TEMPLATE_DRAFT),
    entitled: proposed({ none: "no record says what must be true of the details before a bill is made" }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: ElementOwners }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record gives this request a date to be answered by" }, TEMPLATE_DRAFT),
    answer: proposed([{ record: CustomerAccount }, { record: Product }, { record: ServiceOffer }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FixBillingDataRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10795, name: "Generate customer billing data"
// APQC PCF 8.0, element 10795, definition: "Preparing detailed reports about products purchased by customers. Record and generate a detail account of transactions made by customers fat a particular time and location. Include all details about products such as price, quantity, and name."
// Ours, printed from the slots below, name: "Draw up each transaction for goods and services a customer is billed for"
// Ours, printed from the slots below, definition: "Draw up each transaction for goods and services a customer is billed for, so that the money for goods and services a customer is billed for moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the invoice record. How much is stated by the invoice record. What entitles it is stated by the service engagement record and the sales order record. When it is due, and when it moved, is stated by the invoice record. It is approved only by the decision rights record. Where it is booked is stated by the journal entry record. It starts when a sale is won, a service milestone is accepted or a billing period ends. It reads the product, service offer, service engagement, tax registration, exchange rate and customer account records. The finance agent performs it. It writes the invoice record."
export const e9_2_2_2: Element = {
  id: "9.2.2.2", level: 4, parent: E9_2_2,
  pcf_id: 10795,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: Invoice, words: "goods and services a customer is billed for" }, {
    parties: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    amount: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    reason: proposed([{ record: ServiceEngagement }, { record: SalesOrder }], TEMPLATE_DRAFT),
    date: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    booked: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Invoice, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: TaxRegistration, place: "inside" },
    { record: ExchangeRate, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10796, name: "Transmit billing data to customers"
// APQC PCF 8.0, element 10796, definition: "Providing information to customers about purchases made by them. Communicate the details of purchases. Provide customers with a copy of details for their reference."
// Ours, printed from the slots below, name: "Send the communication about a bill that is ready to pay"
// Ours, printed from the slots below, definition: "Send the communication about a bill that is ready to pay, so that the people a bill that is ready to pay matters to know what they need to know, in time to use it. Whom it is for is stated by the customer account record. What it says is stated by the invoice record. In whose name it is sent is stated by the venture record. Where and when it reaches them is stated by the connection record. What it changed is seen from the payment record. It goes out only once approved by the decision rights record. It starts when a sale is won, a service milestone is accepted or a billing period ends. It reads the invoice and customer account records. The founder performs it. It writes the invoice record."
export const e9_2_2_3: Element = {
  id: "9.2.2.3", level: 4, parent: E9_2_2,
  pcf_id: 10796,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.47), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: Invoice, words: "a bill that is ready to pay" }, {
    audience: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    message: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    sender: proposed({ record: Venture }, TEMPLATE_DRAFT),
    channel: proposed({ record: Connection }, TEMPLATE_DRAFT),
    effect: proposed({ record: Payment }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Invoice, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10797, name: "Post receivable entries"
// APQC PCF 8.0, element 10797, definition: "Registering transactions and their scheduled payments."
// Ours, printed from the slots below, name: "Post to the accounts for money customers have been billed"
// Ours, printed from the slots below, definition: "Post to the accounts for money customers have been billed, so that what came in and went out for money customers have been billed can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is receivables, which activity 9.2.3.4 computes. It is agreed with the invoice record. When it is closed is stated by nothing, because no record says when a period is closed to new entries. Who may post to it is stated by the permission record. It starts when the invoice record is written. It reads the invoice and ledger account records. The finance agent performs it. It writes the journal entry record."
export const e9_2_2_4: Element = {
  id: "9.2.2.4", level: 4, parent: E9_2_2,
  pcf_id: 10797,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("post to", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: Invoice, words: "money customers have been billed" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    balance: proposed({ computed: ReceivablesComputation, from: E9_2_3_4 }, TEMPLATE_DRAFT),
    proof: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when a period is closed to new entries" }, TEMPLATE_DRAFT),
    keeper: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10798, name: "Resolve customer billing inquiries"
// APQC PCF 8.0, element 10798, definition: "Checking and solving billing queries raised by customers."
// Ours, printed from the slots below, name: "Resolve each issue with a bill a customer questions"
// Ours, printed from the slots below, definition: "Resolve each issue with a bill a customer questions, so that what has gone wrong with a bill a customer questions is put right, and does not come back. What went wrong is stated by the support case record. Whom it harms, and how badly, is stated by the support case record. Why it happened is stated by the support case record. What puts it right is stated by the invoice record. Who answers for it is stated by the element owners record. That it is over is shown by the support case record. It starts when a customer asks a question about a bill. It reads the support case, invoice, product, service offer and service engagement records. The finance agent performs it. It writes the invoice record."
export const e9_2_2_5: Element = {
  id: "9.2.2.5", level: 4, parent: E9_2_2,
  pcf_id: 10798,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("resolve", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(IssueTemplate, { of: SupportCase, words: "a bill a customer questions" }, {
    what: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    harmed: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    cause: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    fix: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    owner: proposed({ record: ElementOwners }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Invoice, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "request", ref: BillingQuestionAsked }], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
