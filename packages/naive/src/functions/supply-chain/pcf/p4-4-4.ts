// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E4_4, E4_4_4, E4_4_4_2, E4_4_4_3, E4_4_4_4 } from "./handles.ts";
import { E13_1_4, E13_7_3, E13_8_6, E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { E9_1_3, E9_6_1 } from "../../finance/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ControlTemplate, OrderTemplate, PerformanceTemplate, ProcessTemplate, RequestTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { ProcurementPlan } from "../../../records/types/procurement-plan.record.ts";
import { ReturnAuthorisation } from "../../../records/types/return-authorisation.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { Shipment } from "../../../records/types/shipment.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { WorkOrder } from "../../../records/types/work-order.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CarrierPerformanceComputation = owed("carrier-performance", "computation", "a computation with no module yet");
const FreightAuditComputation = owed("freight-audit", "computation", "a computation with no module yet");
const FunctionSwitchControl = owed("function-switch", "control", "a rule the function views name, with no module yet", "function switch");
const CarrierPerformance = owed("carrier-performance", "record-type", "a derived record type with no module yet");
const FreightAudit = owed("freight-audit", "record-type", "a derived record type with no module yet");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const SupplierContract = owed("supplier-contract", "record-type", "the function views name it; its schema is not built");
const CustomsDeclarationRequest = owed("customs-declaration", "request", "a request kind with no module yet", "customs declaration");
const FleetRequest = owed("fleet", "request", "a request kind with no module yet", "fleet");
const InvoiceDiscrepancyRequest = owed("invoice-discrepancy", "request", "a request kind with no module yet", "invoice discrepancy");
const SupplyChainAgent = owed("supply-chain-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CarrierInvoiceArrived = owed("carrier-invoice-arrived", "trigger", "an event with no module yet", "a carrier invoice arrives");
const ShipmentPacked = owed("shipment-packed", "trigger", "an event with no module yet", "a shipment is packed");

// APQC PCF 8.0, element 10341, name: "Operate outbound transportation"
// APQC PCF 8.0, element 10341, definition: "Creating a plan that specifies the schedule and system for transportation and delivery of the outbound products, as well as tracking the performance of the carrier delivery system. Conduct vehicle management and processing of all carrier-related documents. Suggested KPIs"
// Ours, printed from the slots below, name: "Run the process for carrying goods out to customers"
// Ours, printed from the slots below, definition: "Run the process for carrying goods out to customers, so that carrying goods out to customers comes out the same way each time, whoever does the work. What starts it is stated by the shipment record and the sales order record. What it takes in is stated by the supplier record and the fixed asset record. The steps are stated by the process record. The rules it is held to are stated by the policy record and the procurement plan record. What comes out is stated by the shipment record. Whether it goes right is seen from carrier performance, which activity 4.4.4.2 computes. Who answers for it is stated by the process record. It starts when a shipment is packed or a carrier invoice arrives. It reads the sales order, invoice, fixed asset, supplier, procurement plan and relationship records. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record. It raises a customs declaration request, a fleet request and an invoice discrepancy request. It computes carrier performance and freight audit."
export const e4_4_4: Element = {
  id: "4.4.4", level: 3, parent: E4_4,
  pcf_id: 10341,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Shipment, words: "carrying goods out to customers" }, {
    start: proposed([{ record: Shipment }, { record: SalesOrder }], TEMPLATE_DRAFT),
    uses: proposed([{ record: Supplier }, { record: FixedAsset }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed([{ record: Policy }, { record: ProcurementPlan }], TEMPLATE_DRAFT),
    result: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    watched: proposed({ computed: CarrierPerformanceComputation, from: E4_4_4_2 }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Shipment, type: "stored", place: "inside" },
    { record: CarrierPerformance, type: "computed", place: "inside", by: CarrierPerformanceComputation },
    { record: FreightAudit, type: "computed", place: "inside", by: FreightAuditComputation },
    { record: CustomsDeclarationRequest, type: "stored", place: "inside" },
    { record: FleetRequest, type: "stored", place: "inside" },
    { record: InvoiceDiscrepancyRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: SalesOrder, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: ProcurementPlan, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: FunctionSwitchControl, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ShipmentPacked },
    { kind: "event", ref: CarrierInvoiceArrived },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_7_3,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E9_6_1,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E13_1_4,"kind":"input"},{"to":E9_1_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10360, name: "Plan, transport, and deliver outbound product"
// APQC PCF 8.0, element 10360, definition: "Organizing the transportation and delivery of outbound products. Plan and organize the transportation, shipping, and delivery of the end products. Create a plan that specifies dispatch and delivery of the product to its destination, as well the transportation."
// Ours, printed from the slots below, name: "Plan and deliver each order for goods on their way to a customer"
// Ours, printed from the slots below, definition: "Plan and deliver each order for goods on their way to a customer, so that what was ordered of goods on their way to a customer arrives, complete and on time, and is paid for once. Who orders, and from whom, is stated by the sales order record. What is ordered, and how much, is stated by the sales order record and the shipment record. What it costs is stated by the sales order record. Where and by when it arrives is stated by the shipment record. Its progress is stated by the shipment record. What happens when it is late, wrong or sent back is stated by the return authorisation record and the support case record. It starts when a shipment is packed or a carrier invoice arrives. It reads the shipment, sales order, supplier, procurement plan and relationship records. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record. It raises a customs declaration request."
export const e4_4_4_1: Element = {
  id: "4.4.4.1", level: 4, parent: E4_4_4,
  pcf_id: 10360,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("plan and deliver", TEMPLATE_DRAFT) },
  object: proposed(objectOf(OrderTemplate, { of: SalesOrder, words: "goods on their way to a customer" }, {
    parties: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    items: proposed([{ record: SalesOrder }, { record: Shipment }], TEMPLATE_DRAFT),
    price: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    delivery: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    state: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    short: proposed([{ record: ReturnAuthorisation }, { record: SupportCase }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Shipment, type: "stored", place: "inside" },
    { record: CustomsDeclarationRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Shipment, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: ProcurementPlan, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10361, name: "Track carrier delivery performance"
// APQC PCF 8.0, element 10361, definition: "Monitoring delivery performance when carrying products from the warehouse/distribution centers to the retailers or end consumers. Create a performance metrics based on the key performance indicators."
// Ours, printed from the slots below, name: "Watch the performance of each carrier that takes goods to customers"
// Ours, printed from the slots below, definition: "Watch the performance of each carrier that takes goods to customers, so that where each carrier that takes goods to customers falls short is seen while there is still time to act. What was expected is stated by the shipment record and the supplier contract record. What happened is stated by the shipment record. How far apart the two are is carrier performance, which activity 4.4.4.2 computes. Why they differ is stated by nothing, because no record says why a carrier was late or lost goods. What is done about it is stated by the supplier record. It starts when the shipment record is written. It reads the shipment and supplier records. It is held to the function switch record. The supply chain agent performs it. It computes carrier performance."
export const e4_4_4_2: Element = {
  id: "4.4.4.2", level: 4, parent: E4_4_4,
  pcf_id: 10361,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: Supplier, words: "each carrier that takes goods to customers" }, {
    expected: proposed([{ record: Shipment }, { record: SupplierContract }], TEMPLATE_DRAFT),
    happened: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    gap: proposed({ computed: CarrierPerformanceComputation, from: E4_4_4_2 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why a carrier was late or lost goods" }, TEMPLATE_DRAFT),
    answer: proposed({ record: Supplier }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CarrierPerformance, type: "computed", place: "inside", by: CarrierPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Shipment, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10362, name: "Manage transportation fleet"
// APQC PCF 8.0, element 10362, definition: "Taking care of a range of functions related to the means of transport used for delivering the end products. Manage vehicle financing, vehicle maintenance, vehicle telematics (tracking and diagnostics), driver management, speed management, fuel management, and health and safety management."
// Ours, printed from the slots below, name: "Raise each request for a delivery vehicle or work on one"
// Ours, printed from the slots below, definition: "Raise each request for a delivery vehicle or work on one, so that whoever asks for a delivery vehicle or work on one gets a fair answer in time. Who asks is stated by a fleet request that activity 4.4.4.3 raises. What is asked is stated by a fleet request that activity 4.4.4.3 raises. What entitles them to it is stated by the shipment record and the fixed asset record. Who may answer it is stated by the decision rights record. By when it is answered is stated by the shipment record. The answer, and why, is stated by the fixed asset record and the work order record. It starts when the shipment record is written. It reads the fixed asset and shipment records. It is held to the function switch record. The supply chain agent performs it. It raises a fleet request."
export const e4_4_4_3: Element = {
  id: "4.4.4.3", level: 4, parent: E4_4_4,
  pcf_id: 10362,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("raise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: FixedAsset, words: "a delivery vehicle or work on one" }, {
    asker: proposed({ request: FleetRequest, raised_by: E4_4_4_3 }, TEMPLATE_DRAFT),
    asked: proposed({ request: FleetRequest, raised_by: E4_4_4_3 }, TEMPLATE_DRAFT),
    entitled: proposed([{ record: Shipment }, { record: FixedAsset }], TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    answer: proposed([{ record: FixedAsset }, { record: WorkOrder }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FleetRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: Shipment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10363, name: "Process and audit carrier invoices and documents"
// APQC PCF 8.0, element 10363, definition: "Organizing and inspecting all account statements and any other documentation for the carriers used in delivery. Create, manage, and inspect all documents related to the financial, regulatory, and administrative accounts of all the carriers/freights. Generate receipts for all freight transactions."
// Ours, printed from the slots below, name: "Run the controls on the bills and papers carriers send"
// Ours, printed from the slots below, definition: "Run the controls on the bills and papers carriers send, so that a mistake or a fraud in the bills and papers carriers send is stopped, or seen soon after. The risk it holds down is stated by the risk record. What it checks or limits is stated by the invoice record and the shipment record. It is performed by nothing, because no record says who or what checked a carrier bill. When it runs is stated by the invoice record. That it ran is shown by freight audit, which activity 4.4.4.4 computes. What follows when it fails is stated by an invoice discrepancy request that activity 4.4.4.4 raises. It starts when the shipment record is written. It reads the invoice, shipment and supplier records. It is held to the function switch record. The supply chain agent performs it. It raises an invoice discrepancy request. It computes freight audit."
export const e4_4_4_4: Element = {
  id: "4.4.4.4", level: 4, parent: E4_4_4,
  pcf_id: 10363,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: Invoice, words: "the bills and papers carriers send" }, {
    risk: proposed({ record: Risk }, TEMPLATE_DRAFT),
    check: proposed([{ record: Invoice }, { record: Shipment }], TEMPLATE_DRAFT),
    by: proposed({ none: "no record says who or what checked a carrier bill" }, TEMPLATE_DRAFT),
    when: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: FreightAuditComputation, from: E4_4_4_4 }, TEMPLATE_DRAFT),
    failed: proposed({ request: InvoiceDiscrepancyRequest, raised_by: E4_4_4_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: FreightAudit, type: "computed", place: "inside", by: FreightAuditComputation },
    { record: InvoiceDiscrepancyRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: Shipment, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
