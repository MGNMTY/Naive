// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E4_1_1, E4_2, E4_2_1, E4_2_1_4, E4_2_2, E4_2_3, E4_2_5, E4_2_5_2, E4_2_5_4, E4_4_3_1 } from "./handles.ts";
import { E13_7_3, E13_8_5, E13_8_6, E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { E12_4_4 } from "../../external-relationships/pcf/handles.ts";
import { E11_1_2, E11_4_5 } from "../../risk-and-compliance/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { InformationTemplate, MetricTemplate, PerformanceTemplate, RelationshipTemplate, RequestTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Inspection } from "../../../records/types/inspection.record.ts";
import { InventoryItem } from "../../../records/types/inventory-item.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { Requisition } from "../../../records/types/requisition.record.ts";
import { Shipment } from "../../../records/types/shipment.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const DeliveredQualityComputation = owed("delivered-quality", "computation", "a computation with no module yet");
const StockPositionComputation = owed("stock-position", "computation", "a computation with no module yet");
const SupplierPerformanceComputation = owed("supplier-performance", "computation", "a computation with no module yet");
const SupplyMatchComputation = owed("supply-match", "computation", "a computation with no module yet");
const FunctionSwitchControl = owed("function-switch", "control", "a rule the function views name, with no module yet", "function switch");
const SupplierStatusDecision = owed("supplier-status", "decision", "a decision kind with no module yet", "supplier status");
const DeliveredQuality = owed("delivered-quality", "record-type", "a derived record type with no module yet");
const QualityStandard = owed("quality-standard", "record-type", "the function views name it; its schema is not built");
const StockPosition = owed("stock-position", "record-type", "a derived record type with no module yet");
const SupplierContract = owed("supplier-contract", "record-type", "the function views name it; its schema is not built");
const SupplierPerformance = owed("supplier-performance", "record-type", "a derived record type with no module yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const SupplyChainAgent = owed("supply-chain-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const DeliveryLate = owed("delivery-late", "trigger", "an event with no module yet", "a delivery is late");
const DeliveryRejected = owed("delivery-rejected", "trigger", "an event with no module yet", "a delivery is rejected");
const FreeStockAtReorderPoint = owed("free-stock-at-reorder-point", "trigger", "an event with no module yet", "free stock reaches a reorder point");
const SupplierReviewDue = owed("supplier-review-due", "trigger", "a schedule with no module yet", "a supplier's review date arrives");

// APQC PCF 8.0, element 10280, name: "Manage suppliers"
// APQC PCF 8.0, element 10280, definition: "Collecting and analyzing new information in order to track and rate suppliers through a supplier information management system."
// Ours, printed from the slots below, name: "Manage the relationship with each approved supplier"
// Ours, printed from the slots below, definition: "Manage the relationship with each approved supplier, so that each approved supplier and the business both keep getting what they stay for. The other side is stated by the supplier record. What the business gets from it is stated by the supplier record. What the business owes them is stated by the supplier contract record and the purchase order record. Who speaks to them, and how often, is stated by nothing, because the supplier record names no person to speak to. What has passed between them is stated by the purchase order record and the shipment record. How it stands now is seen from supplier performance, which activity 4.2.5.2 computes. It starts when a supplier's review date arrives, a delivery is late, a delivery is rejected or free stock reaches a reorder point. It reads the purchase order, shipment, inspection, inventory item, stock position and support case records. It is held to the function switch and decision rights records. The supply chain agent performs it. It writes the supplier and requisition records. It records the supplier status decision. It computes supplier performance and delivered quality."
export const e4_2_5: Element = {
  id: "4.2.5", level: 3, parent: E4_2,
  pcf_id: 10280,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.26), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RelationshipTemplate, { of: Supplier, words: "each approved supplier" }, {
    party: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    gives: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    owed: proposed([{ record: SupplierContract }, { record: PurchaseOrder }], TEMPLATE_DRAFT),
    contact: proposed({ none: "the supplier record names no person to speak to" }, TEMPLATE_DRAFT),
    history: proposed([{ record: PurchaseOrder }, { record: Shipment }], TEMPLATE_DRAFT),
    health: proposed({ computed: SupplierPerformanceComputation, from: E4_2_5_2 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Supplier, type: "stored", place: "inside" },
    { record: Requisition, type: "stored", place: "inside" },
    { record: SupplierPerformance, type: "computed", place: "inside", by: SupplierPerformanceComputation },
    { record: DeliveredQuality, type: "computed", place: "inside", by: DeliveredQualityComputation },
    { record: SupplierStatusDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: PurchaseOrder, place: "inside" },
    { record: Shipment, place: "inside" },
    { record: Inspection, place: "inside" },
    { record: InventoryItem, place: "inside" },
    { record: StockPosition, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: SupplierReviewDue },
    { kind: "event", ref: DeliveryLate },
    { kind: "event", ref: DeliveryRejected },
    { kind: "event", ref: FreeStockAtReorderPoint },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("track", DEFINITION_CUE, 0.88, ["grounded"]),
  arrows: proposed([{"to":E4_2_3,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E4_2_1,"kind":"input"},{"to":E4_2_2,"kind":"input"},{"to":E4_1_1,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E11_1_2,"kind":"input"},{"to":E11_4_5,"kind":"input"},{"to":E12_4_4,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10299, name: "Monitor/Manage supplier information"
// APQC PCF 8.0, element 10299, definition: "Examining procurement and vendor performance. Report delivery timing and the quality of the materials procured through different vendors."
// Ours, printed from the slots below, name: "Keep up the information about each supplier's certificates, delivery times and smallest order"
// Ours, printed from the slots below, definition: "Keep up the information about each supplier's certificates, delivery times and smallest order, so that anyone who may see it can rely on what is on record about each supplier's certificates, delivery times and smallest order. What it says is stated by the supplier record. Where it comes from is stated by the supplier record, the purchase order record and the shipment record. What it is used for is stated by the purchase order record and supply match, which activity 4.2.1.4 computes. That it is right is shown by the shipment record. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because no rule for keeping or deleting it is written yet. It starts when a supplier's review date arrives, a delivery is late, a delivery is rejected or free stock reaches a reorder point. It reads the supplier, purchase order and shipment records. It is held to the function switch and decision rights records. The supply chain agent performs it. It writes the supplier record."
export const e4_2_5_1: Element = {
  id: "4.2.5.1", level: 4, parent: E4_2_5,
  pcf_id: 10299,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Supplier, words: "each supplier's certificates, delivery times and smallest order" }, {
    holds: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    source: proposed([{ record: Supplier }, { record: PurchaseOrder }, { record: Shipment }], TEMPLATE_DRAFT),
    used_for: proposed([{ record: PurchaseOrder }, { computed: SupplyMatchComputation, from: E4_2_1_4 }], TEMPLATE_DRAFT),
    correct: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no rule for keeping or deleting it is written yet" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Supplier, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Supplier, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Shipment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10300, name: "Prepare/Analyze procurement and supplier performance"
// APQC PCF 8.0, element 10300, definition: "Assisting the production and inventory processes through the information and reports created. Use the information and metrics of the procurement and vendor performance to enhance or improve the production process."
// Ours, printed from the slots below, name: "Analyze the performance of each supplier"
// Ours, printed from the slots below, definition: "Analyze the performance of each supplier, so that where each supplier falls short is seen while there is still time to act. What was expected is stated by the purchase order record and the supplier contract record. What happened is stated by the shipment record, delivered quality, which activity 4.2.5.4 computes and the support case record. How far apart the two are is supplier performance, which activity 4.2.5.2 computes. Why they differ is stated by nothing, because no record says why a supplier fell short. What is done about it is stated by the supplier status decision. It starts when a supplier's review date arrives, a delivery is late, a delivery is rejected or free stock reaches a reorder point. It reads the purchase order, shipment, delivered quality and support case records. It is held to the decision rights record. The founder performs it. It writes the supplier record. It records the supplier status decision. It computes supplier performance."
export const e4_2_5_2: Element = {
  id: "4.2.5.2", level: 4, parent: E4_2_5,
  pcf_id: 10300,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.64), content: proposed("analyze", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: Supplier, words: "each supplier" }, {
    expected: proposed([{ record: PurchaseOrder }, { record: SupplierContract }], TEMPLATE_DRAFT),
    happened: proposed([{ record: Shipment }, { computed: DeliveredQualityComputation, from: E4_2_5_4 }, { record: SupportCase }], TEMPLATE_DRAFT),
    gap: proposed({ computed: SupplierPerformanceComputation, from: E4_2_5_2 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why a supplier fell short" }, TEMPLATE_DRAFT),
    answer: proposed({ decision: SupplierStatusDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Supplier, type: "stored", place: "inside" },
    { record: SupplierPerformance, type: "computed", place: "inside", by: SupplierPerformanceComputation },
    { record: SupplierStatusDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PurchaseOrder, place: "inside" },
    { record: Shipment, place: "inside" },
    { record: DeliveredQuality, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E4_2_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to enhance or improve the production process", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10301, name: "Support inventory and production processes"
// APQC PCF 8.0, element 10301, definition: "Support inventory and production processes by analyzing impact of procurement decisions and collaborating to constantly improve. (For example, perhaps minimum order requirements could be negotiated to be lower, to reduce excessive inventory and make production more flexible.)"
// Ours, printed from the slots below, name: "Raise each request for more stock of an item that is running low"
// Ours, printed from the slots below, definition: "Raise each request for more stock of an item that is running low, so that whoever asks for more stock of an item that is running low gets a fair answer in time. Who asks is stated by the requisition record. What is asked is stated by the requisition record. What entitles them to it is stated by the inventory item record and stock position, which activity 4.4.3.1 computes. Who may answer it is stated by the decision rights record. By when it is answered is stated by the requisition record. The answer, and why, is stated by the requisition record. It starts when free stock reaches a reorder point. It reads the stock position and inventory item records. It is held to the function switch and decision rights records. The supply chain agent performs it. It writes the requisition record."
export const e4_2_5_3: Element = {
  id: "4.2.5.3", level: 4, parent: E4_2_5,
  pcf_id: 10301,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("raise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: InventoryItem, words: "more stock of an item that is running low" }, {
    asker: proposed({ record: Requisition }, TEMPLATE_DRAFT),
    asked: proposed({ record: Requisition }, TEMPLATE_DRAFT),
    entitled: proposed([{ record: InventoryItem }, { computed: StockPositionComputation, from: E4_4_3_1 }], TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ record: Requisition }, TEMPLATE_DRAFT),
    answer: proposed({ record: Requisition }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Requisition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StockPosition, place: "inside" },
    { record: InventoryItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "event", ref: FreeStockAtReorderPoint }], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10302, name: "Monitor quality of product delivered"
// APQC PCF 8.0, element 10302, definition: "Track the performance of the suppliers on product quality. Use this information to further improve sourcing and supplier performance."
// Ours, printed from the slots below, name: "Track each metric of the quality of what suppliers deliver"
// Ours, printed from the slots below, definition: "Track each metric of the quality of what suppliers deliver, so that how the quality of what suppliers deliver is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the inspection record. It is worked out by the metric record. The latest reading is delivered quality, which activity 4.2.5.4 computes. Later readings are compared with the metric reading record. The target, and the bands around it, are stated by the quality standard record and the metric record. Who answers for it is stated by the metric record. It starts when a supplier's review date arrives, a delivery is late, a delivery is rejected or free stock reaches a reorder point. It reads the inspection record. It is held to the function switch and decision rights records. The supply chain agent performs it. It computes delivered quality."
export const e4_2_5_4: Element = {
  id: "4.2.5.4", level: 4, parent: E4_2_5,
  pcf_id: 10302,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.67), content: proposed("track", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: Inspection, words: "the quality of what suppliers deliver" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ computed: DeliveredQualityComputation, from: E4_2_5_4 }, TEMPLATE_DRAFT),
    baseline: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    target: proposed([{ record: QualityStandard }, { record: Metric }], TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DeliveredQuality, type: "computed", place: "inside", by: DeliveredQualityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Inspection, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
