// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E4, E4_2, E4_2_4, E4_4_2, E4_4_3 } from "./handles.ts";
import { E13_7_3 } from "../../capabilities/pcf/handles.ts";
import { E9_1_3, E9_1_4, E9_1_5, E9_3_2, E9_3_4, E9_6_1, E9_7_2, E9_11_7 } from "../../finance/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { DecisionTemplate, IssueTemplate, OrderTemplate, RequestTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { InventoryItem } from "../../../records/types/inventory-item.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { ProcurementPlan } from "../../../records/types/procurement-plan.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { Quote } from "../../../records/types/quote.record.ts";
import { Requisition } from "../../../records/types/requisition.record.ts";
import { Shipment } from "../../../records/types/shipment.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const FunctionSwitchControl = owed("function-switch", "control", "a rule the function views name, with no module yet", "function switch");
const SourcingPolicyAndItsControlsControl = owed("sourcing-policy-and-its-controls", "control", "a rule the function views name, with no module yet", "sourcing policy and its controls");
const SupplierContract = owed("supplier-contract", "record-type", "the function views name it; its schema is not built");
const PayRequest = owed("pay", "request", "a request kind with no module yet", "pay");
const SendPurchaseOrderRequest = owed("send-purchase-order", "request", "a request kind with no module yet", "send purchase order");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const SupplyChainAgent = owed("supply-chain-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const InvoiceArrived = owed("invoice-arrived", "trigger", "an event with no module yet", "an invoice arrives");
const ReceiptArrived = owed("receipt-arrived", "trigger", "an event with no module yet", "a receipt arrives");
const RequisitionRaised = owed("requisition-raised", "trigger", "an event with no module yet", "a requisition is raised");
const SupplierConfirmedDate = owed("supplier-confirmed-date", "trigger", "an event with no module yet", "a supplier confirms a date");
const SupplierMissedDate = owed("supplier-missed-date", "trigger", "an event with no module yet", "a supplier misses a date");

// APQC PCF 8.0, element 10279, name: "Order materials and services"
// APQC PCF 8.0, element 10279, definition: "Creating and approving requisitions and distributing purchase orders accordingly. Hasten the procurement process to satisfy internal needs. Suggested KPI"
// Ours, printed from the slots below, name: "Place and follow each order for materials and services"
// Ours, printed from the slots below, definition: "Place and follow each order for materials and services, so that what was ordered of materials and services arrives, complete and on time, and is paid for once. Who orders, and from whom, is stated by the purchase order record. What is ordered, and how much, is stated by the purchase order record. What it costs is stated by the purchase order record. Where and by when it arrives is stated by the purchase order record. Its progress is stated by the purchase order record. What happens when it is late, wrong or sent back is stated by the supplier contract record and the purchase order record. It starts when a requisition is raised, a supplier confirms a date, a supplier misses a date, a receipt arrives or an invoice arrives. It reads the procurement plan, supplier, supplier contract, budget, inventory item, shipment and invoice records. It is held to the function switch, sourcing policy and its controls and decision rights records. The supply chain agent performs it. It writes the requisition and purchase order records. It raises a request to send purchase order and a request to pay."
export const e4_2_4: Element = {
  id: "4.2.4", level: 3, parent: E4_2,
  pcf_id: 10279,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.55), content: proposed("place and follow", TEMPLATE_DRAFT) },
  object: proposed(objectOf(OrderTemplate, { of: PurchaseOrder, words: "materials and services" }, {
    parties: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    items: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    price: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    delivery: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    state: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    short: proposed([{ record: SupplierContract }, { record: PurchaseOrder }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Requisition, type: "stored", place: "inside" },
    { record: PurchaseOrder, type: "stored", place: "inside" },
    { record: SendPurchaseOrderRequest, type: "stored", place: "inside" },
    { record: PayRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: SupplierContract, place: "inside" },
    { record: Budget, place: "inside" },
    { record: InventoryItem, place: "inside" },
    { record: Shipment, place: "inside" },
    { record: Invoice, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: SourcingPolicyAndItsControlsControl, source: E4 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: RequisitionRaised },
    { kind: "event", ref: SupplierConfirmedDate },
    { kind: "event", ref: SupplierMissedDate },
    { kind: "event", ref: ReceiptArrived },
    { kind: "event", ref: InvoiceArrived },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E4_4_2,"kind":"input"},{"to":E9_6_1,"kind":"input"},{"to":E9_3_2,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E9_1_3,"kind":"input"},{"to":E9_1_4,"kind":"input"},{"to":E9_1_5,"kind":"input"},{"to":E9_11_7,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E9_7_2,"kind":"input"},{"to":E4_4_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10292, name: "Process/Review requisitions"
// APQC PCF 8.0, element 10292, definition: "Handling operations related to processing/reviewing the requisitions. Establish and maintain procedures for the initiation, authorization, and processing of purchase requirements to procure products/services."
// Ours, printed from the slots below, name: "Review each request for something to be bought"
// Ours, printed from the slots below, definition: "Review each request for something to be bought, so that whoever asks for something to be bought gets a fair answer in time. Who asks is stated by the requisition record. What is asked is stated by the requisition record. What entitles them to it is stated by the policy record and the procurement plan record. Who may answer it is stated by the decision rights record. By when it is answered is stated by the requisition record. The answer, and why, is stated by the requisition record. It starts when a requisition is raised, a supplier confirms a date, a supplier misses a date, a receipt arrives or an invoice arrives. It reads the procurement plan and inventory item records. It is held to the sourcing policy and its controls record. The supply chain agent performs it. It writes the requisition record."
export const e4_2_4_1: Element = {
  id: "4.2.4.1", level: 4, parent: E4_2_4,
  pcf_id: 10292,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.44), content: proposed("review", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: Requisition, words: "something to be bought" }, {
    asker: proposed({ record: Requisition }, TEMPLATE_DRAFT),
    asked: proposed({ record: Requisition }, TEMPLATE_DRAFT),
    entitled: proposed([{ record: Policy }, { record: ProcurementPlan }], TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ record: Requisition }, TEMPLATE_DRAFT),
    answer: proposed({ record: Requisition }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Requisition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: InventoryItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SourcingPolicyAndItsControlsControl, source: E4_2_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10293, name: "Approve requisitions"
// APQC PCF 8.0, element 10293, definition: "Approving requisitions for materials and services. Examine distributor-specific requests, and validate them individually."
// Ours, printed from the slots below, name: "Make the decision about whether to spend money on something a person asked for"
// Ours, printed from the slots below, definition: "Make the decision about whether to spend money on something a person asked for, so that the choice about whether to spend money on something a person asked for is made once, by the one who may make it, for reasons that can be read later. The question is stated by the requisition record. What could be chosen is stated by nothing, because the only choices are to approve the request or turn it down. The options are judged by the budget record and the policy record. What is known about each option is stated by the requisition record. Who may decide is stated by the decision rights record. What follows from it is stated by the purchase order record. It starts when a requisition is raised, a supplier confirms a date, a supplier misses a date, a receipt arrives or an invoice arrives. It reads the requisition and budget records. It is held to the sourcing policy and its controls and decision rights records. The founder performs it. It writes the requisition record."
export const e4_2_4_2: Element = {
  id: "4.2.4.2", level: 4, parent: E4_2_4,
  pcf_id: 10293,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Requisition, words: "whether to spend money on something a person asked for" }, {
    question: proposed({ record: Requisition }, TEMPLATE_DRAFT),
    options: proposed({ none: "the only choices are to approve the request or turn it down" }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Budget }, { record: Policy }], TEMPLATE_DRAFT),
    evidence: proposed({ record: Requisition }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Requisition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requisition, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: SourcingPolicyAndItsControlsControl, source: E4_2_4 },
    { ref: DecisionRights, source: E4_2_4 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10294, name: "Solicit supplier quotes"
// APQC PCF 8.0, element 10294, definition: "Requesting quotes from suppliers. Use a request for quotation (RFQ) to invite suppliers into a bidding process for specific products/services."
// Ours, printed from the slots below, name: "Send each request for a supplier's price on an approved purchase"
// Ours, printed from the slots below, definition: "Send each request for a supplier's price on an approved purchase, so that whoever asks for a supplier's price on an approved purchase gets a fair answer in time. Who asks is stated by the requisition record. What is asked is stated by the quote record. What entitles them to it is stated by the requisition record. Who may answer it is stated by the supplier record. By when it is answered is stated by the quote record. The answer, and why, is stated by the quote record and the requisition record. It starts when a requisition is raised, a supplier confirms a date, a supplier misses a date, a receipt arrives or an invoice arrives. It reads the requisition and supplier records. It is held to the sourcing policy and its controls record. The founder performs it. It writes the requisition record."
export const e4_2_4_3: Element = {
  id: "4.2.4.3", level: 4, parent: E4_2_4,
  pcf_id: 10294,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.65), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: Quote, words: "a supplier's price on an approved purchase" }, {
    asker: proposed({ record: Requisition }, TEMPLATE_DRAFT),
    asked: proposed({ record: Quote }, TEMPLATE_DRAFT),
    entitled: proposed({ record: Requisition }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    due: proposed({ record: Quote }, TEMPLATE_DRAFT),
    answer: proposed([{ record: Quote }, { record: Requisition }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Requisition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requisition, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SourcingPolicyAndItsControlsControl, source: E4_2_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10295, name: "Create/Distribute purchase orders"
// APQC PCF 8.0, element 10295, definition: "Creating and placing the orders for purchasing materials and services from suppliers. Analyze vendor quotes. Choose the most cost-effective vendors. Create vendor-specific orders. Distribute them in order to initiate the purchasing process."
// Ours, printed from the slots below, name: "Create and send each order for an approved purchase"
// Ours, printed from the slots below, definition: "Create and send each order for an approved purchase, so that what was ordered of an approved purchase arrives, complete and on time, and is paid for once. Who orders, and from whom, is stated by the purchase order record. What is ordered, and how much, is stated by the purchase order record. What it costs is stated by the purchase order record. Where and by when it arrives is stated by the purchase order record. Its progress is stated by the purchase order record. What happens when it is late, wrong or sent back is stated by the supplier contract record and the purchase order record. It starts when the requisition record is written. It reads the requisition, supplier and supplier contract records. It is held to the sourcing policy and its controls and decision rights records. The founder performs it. It writes the purchase order record. It raises a request to send purchase order."
export const e4_2_4_4: Element = {
  id: "4.2.4.4", level: 4, parent: E4_2_4,
  pcf_id: 10295,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("create and send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(OrderTemplate, { of: Requisition, words: "an approved purchase" }, {
    parties: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    items: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    price: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    delivery: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    state: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    short: proposed([{ record: SupplierContract }, { record: PurchaseOrder }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PurchaseOrder, type: "stored", place: "inside" },
    { record: SendPurchaseOrderRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requisition, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: SupplierContract, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: SourcingPolicyAndItsControlsControl, source: E4_2_4 },
    { ref: DecisionRights, source: E4_2_4 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("initiate the purchasing process", DEFINITION_CUE, 0.91, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10296, name: "Expedite orders and satisfy inquiries"
// APQC PCF 8.0, element 10296, definition: "Accelerating the purchase orders in order to fulfill the internal needs (for raw materials) depicted through inquiries."
// Ours, printed from the slots below, name: "Speed up each order for supplies needed sooner than promised"
// Ours, printed from the slots below, definition: "Speed up each order for supplies needed sooner than promised, so that what was ordered of supplies needed sooner than promised arrives, complete and on time, and is paid for once. Who orders, and from whom, is stated by the purchase order record. What is ordered, and how much, is stated by the purchase order record and the requisition record. What it costs is stated by the purchase order record. Where and by when it arrives is stated by the purchase order record. Its progress is stated by the purchase order record. What happens when it is late, wrong or sent back is stated by the supplier contract record and the purchase order record. It starts when the requisition record is written. It reads the purchase order and requisition records. It is held to the function switch, sourcing policy and its controls and decision rights records. The supply chain agent performs it. It writes the purchase order record."
export const e4_2_4_5: Element = {
  id: "4.2.4.5", level: 4, parent: E4_2_4,
  pcf_id: 10296,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.67), content: proposed("speed up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(OrderTemplate, { of: PurchaseOrder, words: "supplies needed sooner than promised" }, {
    parties: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    items: proposed([{ record: PurchaseOrder }, { record: Requisition }], TEMPLATE_DRAFT),
    price: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    delivery: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    state: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    short: proposed([{ record: SupplierContract }, { record: PurchaseOrder }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PurchaseOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PurchaseOrder, place: "inside" },
    { record: Requisition, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("fulfill the internal needs ( for raw materials ) depicted through inquiries", DEFINITION_CUE, 0.97),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10297, name: "Reconcile purchase orders"
// APQC PCF 8.0, element 10297, definition: "Verify that purchase orders are filled as expected: verify that items and quantities are delivered as expected, based on purchase order details and goods receipts."
// Ours, printed from the slots below, name: "Match and close each order for supplies the supplier has sent and billed"
// Ours, printed from the slots below, definition: "Match and close each order for supplies the supplier has sent and billed, so that what was ordered of supplies the supplier has sent and billed arrives, complete and on time, and is paid for once. Who orders, and from whom, is stated by the purchase order record. What is ordered, and how much, is stated by the purchase order record and the shipment record. What it costs is stated by the purchase order record and the invoice record. Where and by when it arrives is stated by the shipment record. Its progress is stated by the purchase order record. What happens when it is late, wrong or sent back is stated by the purchase order record. It starts when a requisition is raised, a supplier confirms a date, a supplier misses a date, a receipt arrives or an invoice arrives. It reads the purchase order, shipment and invoice records. It is held to the function switch, sourcing policy and its controls and decision rights records. The supply chain agent performs it. It writes the purchase order record. It raises a request to pay."
export const e4_2_4_6: Element = {
  id: "4.2.4.6", level: 4, parent: E4_2_4,
  pcf_id: 10297,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("match and close", TEMPLATE_DRAFT) },
  object: proposed(objectOf(OrderTemplate, { of: Invoice, words: "supplies the supplier has sent and billed" }, {
    parties: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    items: proposed([{ record: PurchaseOrder }, { record: Shipment }], TEMPLATE_DRAFT),
    price: proposed([{ record: PurchaseOrder }, { record: Invoice }], TEMPLATE_DRAFT),
    delivery: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    state: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    short: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PurchaseOrder, type: "stored", place: "inside" },
    { record: PayRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PurchaseOrder, place: "inside" },
    { record: Shipment, place: "inside" },
    { record: Invoice, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10298, name: "Research/Resolve order exceptions"
// APQC PCF 8.0, element 10298, definition: "Identifying and resolving any exceptions. Address the internal needs/inquiries for materials that cannot be procured immediately. Research inquiries that require the need of exceptional materials."
// Ours, printed from the slots below, name: "Resolve each issue with a supplier order that does not match its delivery or its bill"
// Ours, printed from the slots below, definition: "Resolve each issue with a supplier order that does not match its delivery or its bill, so that what has gone wrong with a supplier order that does not match its delivery or its bill is put right, and does not come back. What went wrong is stated by the purchase order record. Whom it harms, and how badly, is stated by the requisition record. Why it happened is stated by the shipment record and the invoice record. What puts it right is stated by the purchase order record. Who answers for it is stated by nothing, because no record names who answers for putting an order right. That it is over is shown by the purchase order record. It starts when a requisition is raised, a supplier confirms a date, a supplier misses a date, a receipt arrives or an invoice arrives. It reads the purchase order, shipment and invoice records. It is held to the function switch, sourcing policy and its controls and decision rights records. The supply chain agent performs it. It writes the purchase order record."
export const e4_2_4_7: Element = {
  id: "4.2.4.7", level: 4, parent: E4_2_4,
  pcf_id: 10298,
  verb: { generic: proposed("modify", TEMPLATE_DRAFT), content: proposed("resolve", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: PurchaseOrder, words: "a supplier order that does not match its delivery or its bill" }, {
    what: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    harmed: proposed({ record: Requisition }, TEMPLATE_DRAFT),
    cause: proposed([{ record: Shipment }, { record: Invoice }], TEMPLATE_DRAFT),
    fix: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    owner: proposed({ none: "no record names who answers for putting an order right" }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PurchaseOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PurchaseOrder, place: "inside" },
    { record: Shipment, place: "inside" },
    { record: Invoice, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
