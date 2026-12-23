// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3, E3_3_5, E3_5, E3_5_4, E3_5_4_2, E3_5_4_3, E3_5_4_4 } from "./handles.ts";
import { E13_7_3, E13_8_5, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { E9_1_5, E9_2_3, E9_2_4, E9_3_2 } from "../../finance/pcf/handles.ts";
import { E5_4_2, E5_4_3 } from "../../service-delivery/pcf/handles.ts";
import { E4_1_4, E4_3_1, E4_3_2, E4_4_3, E4_4_4 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, ChangeTemplate, InformationTemplate, OrderTemplate, ProcessTemplate, RequestTemplate, ResourceTemplate } from "../../metamodel/head-nouns.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Interaction } from "../../../records/types/interaction.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Opportunity } from "../../../records/types/opportunity.record.ts";
import { Party } from "../../../records/types/party.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Quote } from "../../../records/types/quote.record.ts";
import { ReturnAuthorisation } from "../../../records/types/return-authorisation.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { ServiceEngagement } from "../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../records/types/service-offer.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const AvailabilityComputation = owed("availability", "computation", "a computation with no module yet");
const OnlyAPersonAcceptsAnOrderOrCommitsARelationshipControl = owed("only-a-person-accepts-an-order-or-commits-a-relationship", "control", "a rule the function views name, with no module yet", "rule that only a person accepts an order or commits a relationship");
const AccessAndRetentionDecision = owed("access-and-retention", "decision", "a decision kind with no module yet", "access and retention");
const Availability = owed("availability", "record-type", "a derived record type with no module yet");
const CustomerAccount = owed("customer-account", "record-type", "the function views name it; its schema is not built");
const CustomerContract = owed("customer-contract", "record-type", "the function views name it; its schema is not built");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const FulfilOrderRequest = owed("fulfil-order", "request", "a request kind with no module yet", "fulfil order");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const MarketingAndSalesAgent = owed("marketing-and-sales-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const OrderPlacedDirectly = owed("order-placed-directly", "trigger", "an event with no module yet", "a customer places an order directly");
const QuoteAccepted = owed("quote-accepted", "trigger", "an event with no module yet", "a customer accepts a quote");

// APQC PCF 8.0, element 10185, name: "Manage sales orders"
// APQC PCF 8.0, element 10185, definition: "Taking, receiving, processing, and acknowledging new customer orders or amendments to outstanding customer orders. Monitoring status from order receipt to customer delivery/customer invoicing."
// Ours, printed from the slots below, name: "Manage each order for the business's products and services"
// Ours, printed from the slots below, definition: "Manage each order for the business's products and services, so that what was ordered of the business's products and services arrives, complete and on time, and is paid for once. Who orders, and from whom, is stated by the sales order record. What is ordered, and how much, is stated by the sales order record. What it costs is stated by the sales order record. Where and by when it arrives is stated by the sales order record. Its progress is stated by the sales order record and the service engagement record. What happens when it is late, wrong or sent back is stated by the customer contract record and the return authorisation record. It starts when a customer accepts a quote or a customer places an order directly. It reads the quote, opportunity, customer contract, customer account, product, service offer, service engagement and obligation records. It is held to the decision rights record and the rule that only a person accepts an order or commits a relationship. The marketing and sales agent performs it. It writes the sales order, customer account, relationship and interaction records. It raises a request to fulfil order. It computes availability."
export const e3_5_4: Element = {
  id: "3.5.4", level: 3, parent: E3_5,
  pcf_id: 10185,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(OrderTemplate, { of: SalesOrder, words: "the business's products and services" }, {
    parties: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    items: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    price: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    delivery: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    state: proposed([{ record: SalesOrder }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    short: proposed([{ record: CustomerContract }, { record: ReturnAuthorisation }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SalesOrder, type: "stored", place: "inside" },
    { record: CustomerAccount, type: "stored", place: "inside" },
    { record: Relationship, type: "stored", place: "inside" },
    { record: Interaction, type: "stored", place: "inside" },
    { record: Availability, type: "computed", place: "inside", by: AvailabilityComputation },
    { record: FulfilOrderRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Quote, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: CustomerContract, place: "inside" },
    { record: CustomerAccount, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: OnlyAPersonAcceptsAnOrderOrCommitsARelationshipControl, source: E3 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: QuoteAccepted },
    { kind: "event", ref: OrderPlacedDirectly },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E4_3_2,"kind":"input"},{"to":E4_4_3,"kind":"input"},{"to":E4_4_4,"kind":"input"},{"to":E4_1_4,"kind":"input"},{"to":E4_3_1,"kind":"input"},{"to":E5_4_2,"kind":"input"},{"to":E5_4_3,"kind":"input"},{"to":E9_1_5,"kind":"input"},{"to":E9_2_3,"kind":"input"},{"to":E9_2_4,"kind":"input"},{"to":E9_3_2,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E3_3_5,"kind":"input"}], PAIRWISE_ARROWS, 0.98),
};

// APQC PCF 8.0, element 10194, name: "Accept and validate sales orders"
// APQC PCF 8.0, element 10194, definition: "Receiving and confirming orders from customers. Verify that no extra expenses have to be disbursed on part of the organization for labor or inventory when processing the order."
// Ours, printed from the slots below, name: "Accept each order for products or services a customer has just asked for"
// Ours, printed from the slots below, definition: "Accept each order for products or services a customer has just asked for, so that what was ordered of products or services a customer has just asked for arrives, complete and on time, and is paid for once. Who orders, and from whom, is stated by the sales order record and the relationship record. What is ordered, and how much, is stated by the sales order record and the quote record. What it costs is stated by the sales order record and the quote record. Where and by when it arrives is stated by the sales order record. Its progress is stated by the sales order record. What happens when it is late, wrong or sent back is stated by the customer contract record and the return authorisation record. It starts when a customer accepts a quote or a customer places an order directly. It reads the quote, opportunity, customer contract, relationship and obligation records. It is held to the decision rights record and the rule that only a person accepts an order or commits a relationship. The founder performs it. It writes the sales order and relationship records."
export const e3_5_4_1: Element = {
  id: "3.5.4.1", level: 4, parent: E3_5_4,
  pcf_id: 10194,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("accept", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(OrderTemplate, { of: SalesOrder, words: "products or services a customer has just asked for" }, {
    parties: proposed([{ record: SalesOrder }, { record: Relationship }], TEMPLATE_DRAFT),
    items: proposed([{ record: SalesOrder }, { record: Quote }], TEMPLATE_DRAFT),
    price: proposed([{ record: SalesOrder }, { record: Quote }], TEMPLATE_DRAFT),
    delivery: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    state: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    short: proposed([{ record: CustomerContract }, { record: ReturnAuthorisation }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SalesOrder, type: "stored", place: "inside" },
    { record: Relationship, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Quote, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: CustomerContract, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E3_5_4 },
    { ref: OnlyAPersonAcceptsAnOrderOrCommitsARelationshipControl, source: E3_5_4 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10195, name: "Collect and maintain account information"
// APQC PCF 8.0, element 10195, definition: "Collecting and maintaining all account information. Collect information about the purchase, servicing, return, and/or commitment of any products/services on part of the organization to its customers. Bring together information from various organizational divisions, and update periodically."
// Ours, printed from the slots below, name: "Collect and keep the information about each customer's account and what they bought"
// Ours, printed from the slots below, definition: "Collect and keep the information about each customer's account and what they bought, so that anyone who may see it can rely on what is on record about each customer's account and what they bought. What it says is stated by the customer account record, the customer contract record and the sales order record. Where it comes from is stated by the relationship record, the customer contract record and the sales order record. What it is used for is stated by the sales order record and the support case record. That it is right is shown by nothing, because nothing checks an account's details against the customer yet. Who may see and change it is stated by the access and retention decision. How long it is kept is stated by the access and retention decision. It starts when the relationship record is written. It reads the customer account, relationship and customer contract records. It is held to the decision rights record and the rule that only a person accepts an order or commits a relationship. The marketing and sales agent performs it. It writes the customer account record."
export const e3_5_4_2: Element = {
  id: "3.5.4.2", level: 4, parent: E3_5_4,
  pcf_id: 10195,
  verb: { generic: proposed("combine", TEMPLATE_DRAFT), content: proposed("collect and keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: CustomerAccount, words: "each customer's account and what they bought" }, {
    holds: proposed([{ record: CustomerAccount }, { record: CustomerContract }, { record: SalesOrder }], TEMPLATE_DRAFT),
    source: proposed([{ record: Relationship }, { record: CustomerContract }, { record: SalesOrder }], TEMPLATE_DRAFT),
    used_for: proposed([{ record: SalesOrder }, { record: SupportCase }], TEMPLATE_DRAFT),
    correct: proposed({ none: "nothing checks an account's details against the customer yet" }, TEMPLATE_DRAFT),
    access: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: CustomerContract, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10201, name: "Administer key account details"
// APQC PCF 8.0, element 10201, definition: "Managing essential information of customer accounts."
// Ours, printed from the slots below, name: "Keep the information about the terms and key facts of each customer account"
// Ours, printed from the slots below, definition: "Keep the information about the terms and key facts of each customer account, so that anyone who may see it can rely on what is on record about the terms and key facts of each customer account. What it says is stated by the customer account record and the customer contract record. Where it comes from is stated by the customer contract record. What it is used for is stated by the sales order record. That it is right is shown by the customer contract record. Who may see and change it is stated by the access and retention decision. How long it is kept is stated by the access and retention decision. It starts when the relationship record is written. It reads the customer account and customer contract records. It is held to the decision rights record and the rule that only a person accepts an order or commits a relationship. The marketing and sales agent performs it. It writes the customer account record."
export const e3_5_4_2_1: Element = {
  id: "3.5.4.2.1", level: 5, parent: E3_5_4_2,
  pcf_id: 10201,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.51), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: CustomerAccount, words: "the terms and key facts of each customer account" }, {
    holds: proposed([{ record: CustomerAccount }, { record: CustomerContract }], TEMPLATE_DRAFT),
    source: proposed({ record: CustomerContract }, TEMPLATE_DRAFT),
    used_for: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    correct: proposed({ record: CustomerContract }, TEMPLATE_DRAFT),
    access: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: CustomerContract, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10202, name: "Retrieve full customer details"
// APQC PCF 8.0, element 10202, definition: "Obtaining detailed information about customers."
// Ours, printed from the slots below, name: "Look up the information about one customer across every record"
// Ours, printed from the slots below, definition: "Look up the information about one customer across every record, so that anyone who may see it can rely on what is on record about one customer across every record. What it says is stated by the customer account record and the relationship record. Where it comes from is stated by the relationship record, the party record and the sales order record. What it is used for is stated by the sales order record and the support case record. That it is right is shown by the party record. Who may see and change it is stated by the access and retention decision. How long it is kept is stated by the access and retention decision. It starts when the relationship record is written. It reads the customer account and relationship records. It is held to the decision rights record and the rule that only a person accepts an order or commits a relationship. The marketing and sales agent performs it. It writes the customer account record."
export const e3_5_4_2_2: Element = {
  id: "3.5.4.2.2", level: 5, parent: E3_5_4_2,
  pcf_id: 10202,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("look up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: CustomerAccount, words: "one customer across every record" }, {
    holds: proposed([{ record: CustomerAccount }, { record: Relationship }], TEMPLATE_DRAFT),
    source: proposed([{ record: Relationship }, { record: Party }, { record: SalesOrder }], TEMPLATE_DRAFT),
    used_for: proposed([{ record: SalesOrder }, { record: SupportCase }], TEMPLATE_DRAFT),
    correct: proposed({ record: Party }, TEMPLATE_DRAFT),
    access: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10203, name: "Modify involved party details"
// APQC PCF 8.0, element 10203, definition: "Altering information about involved parties."
// Ours, printed from the slots below, name: "Make each change to what is on record about a person or company on an account"
// Ours, printed from the slots below, definition: "Make each change to what is on record about a person or company on an account, so that what is on record about a person or company on an account is altered on purpose, and what depended on the old way still works. What is altered is stated by the customer account record. Why it is made is stated by the interaction record. Whom and what it touches is stated by the customer account record and the relationship record. What could go wrong is stated by nothing, because no record says what a wrong change to an account could upset. How it is undone is stated by nothing, because no record says how a change to an account is undone. It is approved only by the decision rights record. That it took hold is shown by the customer account record. It starts when the relationship record is written. It reads the customer account and relationship records. It is held to the decision rights record and the rule that only a person accepts an order or commits a relationship. The marketing and sales agent performs it. It writes the customer account record."
export const e3_5_4_2_3: Element = {
  id: "3.5.4.2.3", level: 5, parent: E3_5_4_2,
  pcf_id: 10203,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: CustomerAccount, words: "what is on record about a person or company on an account" }, {
    from_to: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    reason: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    touches: proposed([{ record: CustomerAccount }, { record: Relationship }], TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what a wrong change to an account could upset" }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record says how a change to an account is undone" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10204, name: "Record address details"
// APQC PCF 8.0, element 10204, definition: "Documenting address information."
// Ours, printed from the slots below, name: "Record the information about where a customer is and where their orders go"
// Ours, printed from the slots below, definition: "Record the information about where a customer is and where their orders go, so that anyone who may see it can rely on what is on record about where a customer is and where their orders go. What it says is stated by the customer account record and the connection record. Where it comes from is stated by the interaction record. What it is used for is stated by the sales order record. That it is right is shown by nothing, because nothing checks a customer's address before an order is sent. Who may see and change it is stated by the access and retention decision. How long it is kept is stated by the access and retention decision. It starts when the relationship record is written. It reads the customer account and relationship records. It is held to the decision rights record and the rule that only a person accepts an order or commits a relationship. The founder performs it. It writes the customer account record."
export const e3_5_4_2_4: Element = {
  id: "3.5.4.2.4", level: 5, parent: E3_5_4_2,
  pcf_id: 10204,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("record", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InformationTemplate, { of: CustomerAccount, words: "where a customer is and where their orders go" }, {
    holds: proposed([{ record: CustomerAccount }, { record: Connection }], TEMPLATE_DRAFT),
    source: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    used_for: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    correct: proposed({ none: "nothing checks a customer's address before an order is sent" }, TEMPLATE_DRAFT),
    access: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10205, name: "Record contact details"
// APQC PCF 8.0, element 10205, definition: "Documenting contact information."
// Ours, printed from the slots below, name: "Record the information about how to reach the people at a customer"
// Ours, printed from the slots below, definition: "Record the information about how to reach the people at a customer, so that anyone who may see it can rely on what is on record about how to reach the people at a customer. What it says is stated by the customer account record and the connection record. Where it comes from is stated by the interaction record. What it is used for is stated by the interaction record. That it is right is shown by nothing, because nothing checks that a phone number or email still reaches the customer. Who may see and change it is stated by the connection record. How long it is kept is stated by the connection record. It starts when the relationship record is written. It reads the customer account and relationship records. It is held to the decision rights record and the rule that only a person accepts an order or commits a relationship. The founder performs it. It writes the customer account record."
export const e3_5_4_2_5: Element = {
  id: "3.5.4.2.5", level: 5, parent: E3_5_4_2,
  pcf_id: 10205,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("record", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InformationTemplate, { of: CustomerAccount, words: "how to reach the people at a customer" }, {
    holds: proposed([{ record: CustomerAccount }, { record: Connection }], TEMPLATE_DRAFT),
    source: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    used_for: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    correct: proposed({ none: "nothing checks that a phone number or email still reaches the customer" }, TEMPLATE_DRAFT),
    access: proposed({ record: Connection }, TEMPLATE_DRAFT),
    kept_until: proposed({ record: Connection }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10206, name: "Record key customer communication profile details"
// APQC PCF 8.0, element 10206, definition: "Providing information about important business rules regarding communicating with customers."
// Ours, printed from the slots below, name: "Record the information about how and when a customer wishes to be contacted"
// Ours, printed from the slots below, definition: "Record the information about how and when a customer wishes to be contacted, so that anyone who may see it can rely on what is on record about how and when a customer wishes to be contacted. What it says is stated by the customer account record. Where it comes from is stated by the interaction record. What it is used for is stated by the interaction record. That it is right is shown by nothing, because nothing checks a customer's wishes again once they are recorded. Who may see and change it is stated by the access and retention decision. How long it is kept is stated by the access and retention decision. It starts when the relationship record is written. It reads the customer account and relationship records. It is held to the decision rights record and the rule that only a person accepts an order or commits a relationship. The marketing and sales agent performs it. It writes the customer account record."
export const e3_5_4_2_6: Element = {
  id: "3.5.4.2.6", level: 5, parent: E3_5_4_2,
  pcf_id: 10206,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("record", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InformationTemplate, { of: CustomerAccount, words: "how and when a customer wishes to be contacted" }, {
    holds: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    source: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    used_for: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    correct: proposed({ none: "nothing checks a customer's wishes again once they are recorded" }, TEMPLATE_DRAFT),
    access: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10207, name: "Review involved party information"
// APQC PCF 8.0, element 10207, definition: "Revising information about involved parties."
// Ours, printed from the slots below, name: "Make the assessment of what is on record about everyone named on an account"
// Ours, printed from the slots below, definition: "Make the assessment of what is on record about everyone named on an account, so that whether what is on record about everyone named on an account is good enough is known from evidence, and something is done about it. What is looked at is stated by the customer account record and the relationship record. It is held against the party record. The evidence is stated by the customer account record and the interaction record. What was found is stated by the customer account record. Who judges is stated by nothing, because no record names who checks the people on an account. What is done about it is stated by the customer account record. It starts when the relationship record is written. It reads the customer account and relationship records. It is held to the decision rights record and the rule that only a person accepts an order or commits a relationship. The marketing and sales agent performs it. It writes the customer account record."
export const e3_5_4_2_7: Element = {
  id: "3.5.4.2.7", level: 5, parent: E3_5_4_2,
  pcf_id: 10207,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: CustomerAccount, words: "what is on record about everyone named on an account" }, {
    of: proposed([{ record: CustomerAccount }, { record: Relationship }], TEMPLATE_DRAFT),
    against: proposed({ record: Party }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: CustomerAccount }, { record: Interaction }], TEMPLATE_DRAFT),
    found: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    by: proposed({ none: "no record names who checks the people on an account" }, TEMPLATE_DRAFT),
    next: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10208, name: "Terminate involved party information"
// APQC PCF 8.0, element 10208, definition: "Dismissing information about involved parties."
// Ours, printed from the slots below, name: "Remove the information about people and companies who have left an account"
// Ours, printed from the slots below, definition: "Remove the information about people and companies who have left an account, so that anyone who may see it can rely on what is on record about people and companies who have left an account. What it says is stated by the customer account record. Where it comes from is stated by the relationship record and the interaction record. What it is used for is stated by nothing, because it is of no more use once they have left. That it is right is shown by the relationship record. Who may see and change it is stated by the decision rights record. How long it is kept is stated by the access and retention decision. It starts when the relationship record is written. It reads the customer account and relationship records. It is held to the decision rights record and the rule that only a person accepts an order or commits a relationship. The marketing and sales agent performs it. It writes the customer account record."
export const e3_5_4_2_8: Element = {
  id: "3.5.4.2.8", level: 5, parent: E3_5_4_2,
  pcf_id: 10208,
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("remove", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: CustomerAccount, words: "people and companies who have left an account" }, {
    holds: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    source: proposed([{ record: Relationship }, { record: Interaction }], TEMPLATE_DRAFT),
    used_for: proposed({ none: "it is of no more use once they have left" }, TEMPLATE_DRAFT),
    correct: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    access: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10196, name: "Determine availability"
// APQC PCF 8.0, element 10196, definition: "Ascertaining the volume or scale of products/services to provide to customers to fulfill sales orders. Check the finished products stored in warehouses, the production capacity, and (in the case of services) the processing speed, as well as work force availability."
// Ours, printed from the slots below, name: "Work out the resources for filling a customer's order"
// Ours, printed from the slots below, definition: "Work out the resources for filling a customer's order, so that the work of filling a customer's order is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by the sales order record. What is there is stated by availability, which activity 3.5.4.3 computes. When it is needed is stated by the sales order record. Where it comes from is stated by the product record and the service offer record. What it costs is stated by nothing, because no record says what the goods or hours for one order cost. What happens when there is not enough is stated by nothing, because no record says what happens when an order cannot be filled in time. It starts when the sales order record is written. It reads the sales order, product, service offer and service engagement records. It is held to the decision rights record and the rule that only a person accepts an order or commits a relationship. The marketing and sales agent performs it. It computes availability."
export const e3_5_4_3: Element = {
  id: "3.5.4.3", level: 4, parent: E3_5_4,
  pcf_id: 10196,
  verb: { generic: proposed("combine", TEMPLATE_DRAFT), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ResourceTemplate, { of: SalesOrder, words: "filling a customer's order" }, {
    what: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    have: proposed({ computed: AvailabilityComputation, from: E3_5_4_3 }, TEMPLATE_DRAFT),
    when: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    from: proposed([{ record: Product }, { record: ServiceOffer }], TEMPLATE_DRAFT),
    cost: proposed({ none: "no record says what the goods or hours for one order cost" }, TEMPLATE_DRAFT),
    short: proposed({ none: "no record says what happens when an order cannot be filled in time" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Availability, type: "computed", place: "inside", by: AvailabilityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SalesOrder, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to fulfill sales orders", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10197, name: "Determine fulfillment process"
// APQC PCF 8.0, element 10197, definition: "Devising a blueprint for order fulfillment. Create a schematic flow encompassing all activities to deliver orders to the customers. Outline a procedure for satisfying these orders by answering questions about what needs to happen in sequence to realize an order."
// Ours, printed from the slots below, name: "Decide the process for getting an accepted order to its customer"
// Ours, printed from the slots below, definition: "Decide the process for getting an accepted order to its customer, so that getting an accepted order to its customer comes out the same way each time, whoever does the work. What starts it is stated by the sales order record. What it takes in is stated by the sales order record, availability, which activity 3.5.4.3 computes and the service offer record. The steps are stated by the service offer record. The rules it is held to are stated by the sales order record. What comes out is stated by a request to fulfil order that activity 3.5.4.4 raises and the service engagement record. Whether it goes right is seen from the service engagement record. Who answers for it is stated by a request to fulfil order that activity 3.5.4.4 raises. It starts when the sales order record is written or the availability record is written. It reads the sales order, product, service offer and availability records. It is held to the decision rights record and the rule that only a person accepts an order or commits a relationship. The marketing and sales agent performs it. It raises a request to fulfil order."
export const e3_5_4_4: Element = {
  id: "3.5.4.4", level: 4, parent: E3_5_4,
  pcf_id: 10197,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("decide", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: SalesOrder, words: "getting an accepted order to its customer" }, {
    start: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    uses: proposed([{ record: SalesOrder }, { computed: AvailabilityComputation, from: E3_5_4_3 }, { record: ServiceOffer }], TEMPLATE_DRAFT),
    steps: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    rules: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    result: proposed([{ request: FulfilOrderRequest, raised_by: E3_5_4_4 }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    watched: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    owner: proposed({ request: FulfilOrderRequest, raised_by: E3_5_4_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FulfilOrderRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SalesOrder, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: Availability, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to deliver orders to the customers", DEFINITION_CUE, 0.91, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10199, name: "Process back orders and updates"
// APQC PCF 8.0, element 10199, definition: "Processing any unfulfilled orders and updating the status of any orders that have been accepted and are being attended to. Deliver on any purchase orders that remain unserviced due to temporary unavailability of the product/service. Manage any updates to the sales orders. Revise their status in the order system."
// Ours, printed from the slots below, name: "Deal with each order for products or services that were not available at first"
// Ours, printed from the slots below, definition: "Deal with each order for products or services that were not available at first, so that what was ordered of products or services that were not available at first arrives, complete and on time, and is paid for once. Who orders, and from whom, is stated by the sales order record. What is ordered, and how much, is stated by the sales order record. What it costs is stated by the sales order record. Where and by when it arrives is stated by the sales order record and availability, which activity 3.5.4.3 computes. Its progress is stated by the sales order record. What happens when it is late, wrong or sent back is stated by the customer contract record and the return authorisation record. It starts when the availability record is written. It reads the sales order, availability and service engagement records. It is held to the decision rights record and the rule that only a person accepts an order or commits a relationship. The marketing and sales agent performs it. It writes the sales order record."
export const e3_5_4_5: Element = {
  id: "3.5.4.5", level: 4, parent: E3_5_4,
  pcf_id: 10199,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("deal with", TEMPLATE_DRAFT) },
  object: proposed(objectOf(OrderTemplate, { of: SalesOrder, words: "products or services that were not available at first" }, {
    parties: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    items: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    price: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    delivery: proposed([{ record: SalesOrder }, { computed: AvailabilityComputation, from: E3_5_4_3 }], TEMPLATE_DRAFT),
    state: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    short: proposed([{ record: CustomerContract }, { record: ReturnAuthorisation }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SalesOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SalesOrder, place: "inside" },
    { record: Availability, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10200, name: "Handle sales order inquiries including post-order fulfillment transactions"
// APQC PCF 8.0, element 10200, definition: "Attending to any queries received from the customers, even after a sales order has been serviced. Deploy ad hoc personnel for managing these enquiries."
// Ours, printed from the slots below, name: "Handle each request for help or news about an order"
// Ours, printed from the slots below, definition: "Handle each request for help or news about an order, so that whoever asks for help or news about an order gets a fair answer in time. Who asks is stated by the interaction record. What is asked is stated by the interaction record. What entitles them to it is stated by the sales order record and the customer contract record. Who may answer it is stated by the decision rights record. By when it is answered is stated by the support policy record. The answer, and why, is stated by the interaction record and the sales order record. It starts when the customer account record is written. It reads the sales order, interaction, customer account, customer contract and service engagement records. It is held to the decision rights record. The marketing and sales agent performs it. It writes the interaction and sales order records."
export const e3_5_4_6: Element = {
  id: "3.5.4.6", level: 4, parent: E3_5_4,
  pcf_id: 10200,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("handle", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequestTemplate, { of: SalesOrder, words: "help or news about an order" }, {
    asker: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    asked: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    entitled: proposed([{ record: SalesOrder }, { record: CustomerContract }], TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    answer: proposed([{ record: Interaction }, { record: SalesOrder }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Interaction, type: "stored", place: "inside" },
    { record: SalesOrder, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SalesOrder, place: "inside" },
    { record: Interaction, place: "inside" },
    { record: CustomerAccount, place: "inside" },
    { record: CustomerContract, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E3_5_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11518, name: "Provide product tracking"
// APQC PCF 8.0, element 11518, definition: "Providing visibility into the status and progress of products associated with customer orders to support order fulfillment, customer communication, and issue resolution."
// Ours, printed from the slots below, name: "Give the information about where an order has got to"
// Ours, printed from the slots below, definition: "Give the information about where an order has got to, so that anyone who may see it can rely on what is on record about where an order has got to. What it says is stated by the sales order record and the service engagement record. Where it comes from is stated by a request to fulfil order that activity 3.5.4.4 raises and the service engagement record. What it is used for is stated by the sales order record. That it is right is shown by nothing, because nothing checks the reported progress against the delivery itself. Who may see and change it is stated by the access and retention decision. How long it is kept is stated by the access and retention decision. It starts when the fulfil order request is raised. It reads the sales order, fulfil order and service engagement records. It is held to the decision rights record and the rule that only a person accepts an order or commits a relationship. The marketing and sales agent performs it. It writes the sales order record."
export const e3_5_4_7: Element = {
  id: "3.5.4.7", level: 4, parent: E3_5_4,
  pcf_id: 11518,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.68), content: proposed("give", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: SalesOrder, words: "where an order has got to" }, {
    holds: proposed([{ record: SalesOrder }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    source: proposed([{ request: FulfilOrderRequest, raised_by: E3_5_4_4 }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    used_for: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    correct: proposed({ none: "nothing checks the reported progress against the delivery itself" }, TEMPLATE_DRAFT),
    access: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SalesOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SalesOrder, place: "inside" },
    { record: FulfilOrderRequest, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
