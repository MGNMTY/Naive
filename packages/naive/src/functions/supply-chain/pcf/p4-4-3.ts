// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E4_4, E4_4_3, E4_4_3_1, E4_4_3_3, E4_4_3_5, E4_4_3_6, E4_4_4 } from "./handles.ts";
import { E13_1_4, E13_1_5, E13_7_3, E13_8_5, E13_8_6, E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { E5_4_3 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, InformationTemplate, InventoryTemplate, OrderTemplate, PerformanceTemplate, ProcessTemplate } from "../../metamodel/head-nouns.ts";
import { BillOfMaterials } from "../../../records/types/bill-of-materials.record.ts";
import { Inspection } from "../../../records/types/inspection.record.ts";
import { InventoryItem } from "../../../records/types/inventory-item.record.ts";
import { Lot } from "../../../records/types/lot.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { ProcurementPlan } from "../../../records/types/procurement-plan.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { ProductionOrder } from "../../../records/types/production-order.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { ReturnAuthorisation } from "../../../records/types/return-authorisation.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { Shipment } from "../../../records/types/shipment.record.ts";
import { StockCount } from "../../../records/types/stock-count.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const InventoryAccuracyComputation = owed("inventory-accuracy", "computation", "a computation with no module yet");
const ProductAvailabilityComputation = owed("product-availability", "computation", "a computation with no module yet");
const StockPositionComputation = owed("stock-position", "computation", "a computation with no module yet");
const ThirdPartyPerformanceComputation = owed("third-party-performance", "computation", "a computation with no module yet");
const FunctionSwitchControl = owed("function-switch", "control", "a rule the function views name, with no module yet", "function switch");
const InventoryAccuracy = owed("inventory-accuracy", "record-type", "a derived record type with no module yet");
const ProductAvailability = owed("product-availability", "record-type", "a derived record type with no module yet");
const QualityStandard = owed("quality-standard", "record-type", "the function views name it; its schema is not built");
const StockPosition = owed("stock-position", "record-type", "a derived record type with no module yet");
const SupplierContract = owed("supplier-contract", "record-type", "the function views name it; its schema is not built");
const ThirdPartyPerformance = owed("third-party-performance", "record-type", "a derived record type with no module yet");
const SupplyChainAgent = owed("supply-chain-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const DeliveryArrived = owed("delivery-arrived", "trigger", "an event with no module yet", "a delivery arrives");
const SalesOrderAccepted = owed("sales-order-accepted", "trigger", "an event with no module yet", "a sales order is accepted");
const StockCountDue = owed("stock-count-due", "trigger", "a schedule with no module yet", "a stock count falls due");

// APQC PCF 8.0, element 10340, name: "Operate warehousing"
// APQC PCF 8.0, element 10340, definition: "Tracking the inventory deployment. Accept and store products. Ship the products. Measure the accuracy of the inventory. Assess the performance of the outsourced logistics activities. Suggested KPIs"
// Ours, printed from the slots below, name: "Run the process for storing goods and getting orders out of the warehouse"
// Ours, printed from the slots below, definition: "Run the process for storing goods and getting orders out of the warehouse, so that storing goods and getting orders out of the warehouse comes out the same way each time, whoever does the work. What starts it is stated by the shipment record and the sales order record. What it takes in is stated by the inventory item record and the lot record. The steps are stated by the process record. The rules it is held to are stated by the procurement plan record. What comes out is stated by the shipment record and the stock count record. Whether it goes right is seen from inventory accuracy, which activity 4.4.3.5 computes. Who answers for it is stated by the process record. It starts when a delivery arrives, a sales order is accepted or a stock count falls due. It reads the shipment, sales order, inventory item, lot, purchase order, production order, supplier and procurement plan records. It is held to the function switch record. The supply chain agent performs it. It writes the stock count and shipment records. It computes stock position, product availability, inventory accuracy and third party performance."
export const e4_4_3: Element = {
  id: "4.4.3", level: 3, parent: E4_4,
  pcf_id: 10340,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: InventoryItem, words: "storing goods and getting orders out of the warehouse" }, {
    start: proposed([{ record: Shipment }, { record: SalesOrder }], TEMPLATE_DRAFT),
    uses: proposed([{ record: InventoryItem }, { record: Lot }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    result: proposed([{ record: Shipment }, { record: StockCount }], TEMPLATE_DRAFT),
    watched: proposed({ computed: InventoryAccuracyComputation, from: E4_4_3_5 }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: StockCount, type: "stored", place: "inside" },
    { record: Shipment, type: "stored", place: "inside" },
    { record: StockPosition, type: "computed", place: "inside", by: StockPositionComputation },
    { record: ProductAvailability, type: "computed", place: "inside", by: ProductAvailabilityComputation },
    { record: InventoryAccuracy, type: "computed", place: "inside", by: InventoryAccuracyComputation },
    { record: ThirdPartyPerformance, type: "computed", place: "inside", by: ThirdPartyPerformanceComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Shipment, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: InventoryItem, place: "inside" },
    { record: Lot, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: ProductionOrder, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: ProcurementPlan, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: FunctionSwitchControl, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: DeliveryArrived },
    { kind: "event", ref: SalesOrderAccepted },
    { kind: "schedule", ref: StockCountDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_7_3,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E4_4_4,"kind":"input"},{"to":E13_1_4,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E5_4_3,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_8_5,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10353, name: "Manage and track inventory deployment"
// APQC PCF 8.0, element 10353, definition: "Tracking the logistical act of delivering or releasing an inventory item or entity to targeted end users. Track how much inventory has been deployed at all the distribution centers, individually."
// Ours, printed from the slots below, name: "Track the information about how much stock is held or promised at each place"
// Ours, printed from the slots below, definition: "Track the information about how much stock is held or promised at each place, so that anyone who may see it can rely on what is on record about how much stock is held or promised at each place. What it says is stated by stock position, which activity 4.4.3.1 computes. Where it comes from is stated by the stock count record, the shipment record and the sales order record. What it is used for is stated by product availability, which activity 4.4.3.3 computes. That it is right is shown by inventory accuracy, which activity 4.4.3.5 computes. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because it is worked out each time it is read and never kept. It starts when a delivery arrives, a sales order is accepted or a stock count falls due. It reads the stock count, shipment, sales order, purchase order, production order, inventory item and lot records. It is held to the function switch record. The supply chain agent performs it. It computes stock position."
export const e4_4_3_1: Element = {
  id: "4.4.3.1", level: 4, parent: E4_4_3,
  pcf_id: 10353,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("track", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: InventoryItem, words: "how much stock is held or promised at each place" }, {
    holds: proposed({ computed: StockPositionComputation, from: E4_4_3_1 }, TEMPLATE_DRAFT),
    source: proposed([{ record: StockCount }, { record: Shipment }, { record: SalesOrder }], TEMPLATE_DRAFT),
    used_for: proposed({ computed: ProductAvailabilityComputation, from: E4_4_3_3 }, TEMPLATE_DRAFT),
    correct: proposed({ computed: InventoryAccuracyComputation, from: E4_4_3_5 }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "it is worked out each time it is read and never kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: StockPosition, type: "computed", place: "inside", by: StockPositionComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StockCount, place: "inside" },
    { record: Shipment, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: ProductionOrder, place: "inside" },
    { record: InventoryItem, place: "inside" },
    { record: Lot, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10354, name: "Receive, inspect, and store inbound deliveries"
// APQC PCF 8.0, element 10354, definition: "Coordinating the incoming inbound materials/products. Accept the delivery of these materials and the subsequent storage. Track them at the warehouse/distribution center."
// Ours, printed from the slots below, name: "Run the process for taking a delivery into the warehouse"
// Ours, printed from the slots below, definition: "Run the process for taking a delivery into the warehouse, so that taking a delivery into the warehouse comes out the same way each time, whoever does the work. What starts it is stated by the shipment record. What it takes in is stated by the shipment record and the purchase order record. The steps are stated by the process record. The rules it is held to are stated by the quality standard record. What comes out is stated by the shipment record. Whether it goes right is seen from the inspection record and the stock count record. Who answers for it is stated by the process record. It starts when a delivery arrives, a sales order is accepted or a stock count falls due. It reads the shipment, purchase order and inventory item records. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record."
export const e4_4_3_2: Element = {
  id: "4.4.3.2", level: 4, parent: E4_4_3,
  pcf_id: 10354,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Shipment, words: "taking a delivery into the warehouse" }, {
    start: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    uses: proposed([{ record: Shipment }, { record: PurchaseOrder }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed({ record: QualityStandard }, TEMPLATE_DRAFT),
    result: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    watched: proposed([{ record: Inspection }, { record: StockCount }], TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Shipment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Shipment, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: InventoryItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10355, name: "Track product availability"
// APQC PCF 8.0, element 10355, definition: "Keeping track of the availability of different materials/products at the warehouse and distribution centers."
// Ours, printed from the slots below, name: "Track the information about what is free to sell now"
// Ours, printed from the slots below, definition: "Track the information about what is free to sell now, so that anyone who may see it can rely on what is on record about what is free to sell now. What it says is stated by product availability, which activity 4.4.3.3 computes. Where it comes from is stated by stock position, which activity 4.4.3.1 computes and the inventory item record. What it is used for is stated by the sales order record. That it is right is shown by inventory accuracy, which activity 4.4.3.5 computes. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because it is worked out each time it is read and never kept. It starts when the stock position record is written. It reads the stock position and inventory item records. It is held to the function switch record. The supply chain agent performs it. It computes product availability."
export const e4_4_3_3: Element = {
  id: "4.4.3.3", level: 4, parent: E4_4_3,
  pcf_id: 10355,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.64), content: proposed("track", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InformationTemplate, { of: Product, words: "what is free to sell now" }, {
    holds: proposed({ computed: ProductAvailabilityComputation, from: E4_4_3_3 }, TEMPLATE_DRAFT),
    source: proposed([{ computed: StockPositionComputation, from: E4_4_3_1 }, { record: InventoryItem }], TEMPLATE_DRAFT),
    used_for: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    correct: proposed({ computed: InventoryAccuracyComputation, from: E4_4_3_5 }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "it is worked out each time it is read and never kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductAvailability, type: "computed", place: "inside", by: ProductAvailabilityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StockPosition, place: "inside" },
    { record: InventoryItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10356, name: "Pick, pack, and ship product for delivery"
// APQC PCF 8.0, element 10356, definition: "Packing and shipping the product to deliver to the customer. Take care of the internal and external packaging of the products in order to ensure safe transportation of the products from the warehouse to delivery locations. Notify the ERP system and/or Accounts Receivable Dept."
// Ours, printed from the slots below, name: "Pack and send each order for goods picked from the warehouse"
// Ours, printed from the slots below, definition: "Pack and send each order for goods picked from the warehouse, so that what was ordered of goods picked from the warehouse arrives, complete and on time, and is paid for once. Who orders, and from whom, is stated by the sales order record. What is ordered, and how much, is stated by the sales order record. What it costs is stated by the sales order record. Where and by when it arrives is stated by the sales order record. Its progress is stated by the shipment record. What happens when it is late, wrong or sent back is stated by the return authorisation record and the support case record. It starts when the stock position record is written. It reads the sales order, stock position and lot records. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record."
export const e4_4_3_4: Element = {
  id: "4.4.3.4", level: 4, parent: E4_4_3,
  pcf_id: 10356,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.49), content: proposed("pack and send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(OrderTemplate, { of: SalesOrder, words: "goods picked from the warehouse" }, {
    parties: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    items: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    price: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    delivery: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    state: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    short: proposed([{ record: ReturnAuthorisation }, { record: SupportCase }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Shipment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SalesOrder, place: "inside" },
    { record: StockPosition, place: "inside" },
    { record: Lot, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure safe transportation of the products from the warehouse to delivery locations", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10357, name: "Track inventory accuracy"
// APQC PCF 8.0, element 10357, definition: "Monitoring any discrepancies between electronic records that represent the inventory and the physical state of the inventory. Look for discrepancies such as phantom inventory, which includes products that an inventory accounting system considers to be available at the storage location but are not actually available."
// Ours, printed from the slots below, name: "Make the assessment of the match between the stock on record and the stock on the shelf"
// Ours, printed from the slots below, definition: "Make the assessment of the match between the stock on record and the stock on the shelf, so that whether the match between the stock on record and the stock on the shelf is good enough is known from evidence, and something is done about it. What is looked at is stated by stock position, which activity 4.4.3.1 computes. It is held against the stock count record. The evidence is stated by the stock count record. What was found is stated by inventory accuracy, which activity 4.4.3.5 computes. Who judges is stated by the stock count record. What is done about it is stated by the inventory item record. It starts when the stock position record is written. It reads the inventory item, lot, stock position and stock count records. It is held to the function switch record. The supply chain agent performs it. It writes the stock count record. It computes inventory accuracy."
export const e4_4_3_5: Element = {
  id: "4.4.3.5", level: 4, parent: E4_4_3,
  pcf_id: 10357,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: InventoryItem, words: "the match between the stock on record and the stock on the shelf" }, {
    of: proposed({ computed: StockPositionComputation, from: E4_4_3_1 }, TEMPLATE_DRAFT),
    against: proposed({ record: StockCount }, TEMPLATE_DRAFT),
    evidence: proposed({ record: StockCount }, TEMPLATE_DRAFT),
    found: proposed({ computed: InventoryAccuracyComputation, from: E4_4_3_5 }, TEMPLATE_DRAFT),
    by: proposed({ record: StockCount }, TEMPLATE_DRAFT),
    next: proposed({ record: InventoryItem }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: StockCount, type: "stored", place: "inside" },
    { record: InventoryAccuracy, type: "computed", place: "inside", by: InventoryAccuracyComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: InventoryItem, place: "inside" },
    { record: Lot, place: "inside" },
    { record: StockPosition, place: "inside" },
    { record: StockCount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10358, name: "Track third-party logistics storage and shipping performance"
// APQC PCF 8.0, element 10358, definition: "Keeping a track on the storage and shipping performance of third-party agencies. Monitor logistics storage and shipping performance for third-party agencies. Use measures such as a logistics scoreboard, activity-based costing, economic value analysis, and balanced scorecards."
// Ours, printed from the slots below, name: "Watch the performance of each outside firm that stores or ships goods"
// Ours, printed from the slots below, definition: "Watch the performance of each outside firm that stores or ships goods, so that where each outside firm that stores or ships goods falls short is seen while there is still time to act. What was expected is stated by the supplier contract record. What happened is stated by the shipment record and the stock count record. How far apart the two are is third party performance, which activity 4.4.3.6 computes. Why they differ is stated by nothing, because no record says why an outside firm lost, damaged or delayed goods. What is done about it is stated by the supplier record. It starts when the shipment record is written. It reads the supplier, shipment and stock count records. It is held to the function switch record. The supply chain agent performs it. It writes the stock count record. It computes third party performance."
export const e4_4_3_6: Element = {
  id: "4.4.3.6", level: 4, parent: E4_4_3,
  pcf_id: 10358,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.63), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: Supplier, words: "each outside firm that stores or ships goods" }, {
    expected: proposed({ record: SupplierContract }, TEMPLATE_DRAFT),
    happened: proposed([{ record: Shipment }, { record: StockCount }], TEMPLATE_DRAFT),
    gap: proposed({ computed: ThirdPartyPerformanceComputation, from: E4_4_3_6 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why an outside firm lost, damaged or delayed goods" }, TEMPLATE_DRAFT),
    answer: proposed({ record: Supplier }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: StockCount, type: "stored", place: "inside" },
    { record: ThirdPartyPerformance, type: "computed", place: "inside", by: ThirdPartyPerformanceComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Supplier, place: "inside" },
    { record: Shipment, place: "inside" },
    { record: StockCount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10359, name: "Manage physical finished goods inventory"
// APQC PCF 8.0, element 10359, definition: "Administering the movement of the finished products that are processed by the organization through its warehouses. Track goods through the use of systems such as barcodes in order to monitor the volumes available, quantity of out- flowing goods, remaining shelf life of the product, etc.--ultimately, to best manage the warehouse capacity."
// Ours, printed from the slots below, name: "Look after the inventory of finished product in the warehouse"
// Ours, printed from the slots below, definition: "Look after the inventory of finished product in the warehouse, so that there is enough finished product in the warehouse when it is needed, and no money sits in what is not. What is held, and how much, is stated by the inventory item record. Its place is stated by the inventory item record. What comes in and goes out is stated by the shipment record and the stock count record. When more is ordered is stated by the inventory item record. What it is worth is stated by the bill of materials record. That the count is right is shown by the stock count record. It starts when the stock position record is written. It reads the inventory item, lot and stock position records. It is held to the function switch record. The supply chain agent performs it. It writes the stock count record."
export const e4_4_3_7: Element = {
  id: "4.4.3.7", level: 4, parent: E4_4_3,
  pcf_id: 10359,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("look after", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InventoryTemplate, { of: InventoryItem, words: "finished product in the warehouse" }, {
    what: proposed({ record: InventoryItem }, TEMPLATE_DRAFT),
    where: proposed({ record: InventoryItem }, TEMPLATE_DRAFT),
    moves: proposed([{ record: Shipment }, { record: StockCount }], TEMPLATE_DRAFT),
    reorder: proposed({ record: InventoryItem }, TEMPLATE_DRAFT),
    worth: proposed({ record: BillOfMaterials }, TEMPLATE_DRAFT),
    checked: proposed({ record: StockCount }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: StockCount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: InventoryItem, place: "inside" },
    { record: Lot, place: "inside" },
    { record: StockPosition, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20957, name: "Manage warehouse transfers"
// APQC PCF 8.0, element 20957, definition: "Shipping items from one warehouse to another in a multi-warehouse environment. A warehouse transfer is typically handled electronically in a system designed to replicate the physical processes involved with transferring items from one warehouse to another."
// Ours, printed from the slots below, name: "Run the process for moving stock from one warehouse to another"
// Ours, printed from the slots below, definition: "Run the process for moving stock from one warehouse to another, so that moving stock from one warehouse to another comes out the same way each time, whoever does the work. What starts it is stated by stock position, which activity 4.4.3.1 computes. What it takes in is stated by the inventory item record. The steps are stated by the process record. The rules it is held to are stated by the procurement plan record and the policy record. What comes out is stated by the shipment record. Whether it goes right is seen from the stock count record. Who answers for it is stated by the process record. It starts when the stock position record is written. It reads the stock position and procurement plan records. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record."
export const e4_4_3_8: Element = {
  id: "4.4.3.8", level: 4, parent: E4_4_3,
  pcf_id: 20957,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Shipment, words: "moving stock from one warehouse to another" }, {
    start: proposed({ computed: StockPositionComputation, from: E4_4_3_1 }, TEMPLATE_DRAFT),
    uses: proposed({ record: InventoryItem }, TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed([{ record: ProcurementPlan }, { record: Policy }], TEMPLATE_DRAFT),
    result: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    watched: proposed({ record: StockCount }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Shipment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StockPosition, place: "inside" },
    { record: ProcurementPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: proposed(["one warehouse to another in a multi - warehouse environment"], DEFINITION_CUE, 0.72),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
