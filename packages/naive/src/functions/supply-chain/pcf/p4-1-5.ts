// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E4_1, E4_1_5, E4_1_5_3, E4_1_5_8, E4_1_5_11, E4_1_5_12, E4_4_3_1, E4_4_3_5 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CostTemplate, InformationTemplate, InventoryTemplate, MetricTemplate, PerformanceTemplate, PlanTemplate, RequirementTemplate, ResourceTemplate, ScheduleTemplate } from "../../metamodel/head-nouns.ts";
import { BillOfMaterials } from "../../../records/types/bill-of-materials.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Forecast } from "../../../records/types/forecast.record.ts";
import { InventoryItem } from "../../../records/types/inventory-item.record.ts";
import { Lease } from "../../../records/types/lease.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { ProcurementPlan } from "../../../records/types/procurement-plan.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { ProductionOrder } from "../../../records/types/production-order.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { Shipment } from "../../../records/types/shipment.record.ts";
import { StockCount } from "../../../records/types/stock-count.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CapacityUtilizationComputation = owed("capacity-utilization", "computation", "a computation with no module yet");
const DispatchAttainmentComputation = owed("dispatch-attainment", "computation", "a computation with no module yet");
const InventoryAccuracyComputation = owed("inventory-accuracy", "computation", "a computation with no module yet");
const LandedCostComputation = owed("landed-cost", "computation", "a computation with no module yet");
const StockPositionComputation = owed("stock-position", "computation", "a computation with no module yet");
const FunctionSwitchControl = owed("function-switch", "control", "a rule the function views name, with no module yet", "function switch");
const DistributionNetworkDecision = owed("distribution-network", "decision", "a decision kind with no module yet", "distribution network");
const CapacityUtilization = owed("capacity-utilization", "record-type", "a derived record type with no module yet");
const DispatchAttainment = owed("dispatch-attainment", "record-type", "a derived record type with no module yet");
const LandedCost = owed("landed-cost", "record-type", "a derived record type with no module yet");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const StockPosition = owed("stock-position", "record-type", "a derived record type with no module yet");
const StorageFacilityRequest = owed("storage-facility", "request", "a request kind with no module yet", "storage facility");
const SupplyChainAgent = owed("supply-chain-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const DemandForecastRecorded = owed("demand-forecast-recorded", "trigger", "an event with no module yet", "a demand forecast is recorded");
const DestinationAdded = owed("destination-added", "trigger", "an event with no module yet", "a destination is added");
const DispatchAttainmentBelowLine = owed("dispatch-attainment-below-line", "trigger", "an event with no module yet", "dispatch plan attainment falls below its line");
const PartnerAdded = owed("partner-added", "trigger", "an event with no module yet", "a partner is added");

// APQC PCF 8.0, element 17042, name: "Plan distribution requirements"
// APQC PCF 8.0, element 17042, definition: "Maintaining master data of finished products and inventory. Identify the requirements of finished products at the destination, as well as partner requirements. Calculate the consolidation at source. Manage replenishment planning. Create and administer a dispatch plan. Calculate load plans for destinations and partners. Manage the cost of supplying these products. Ensure effective utilization of capacity."
// Ours, printed from the slots below, name: "Make the plan for getting finished products to every place that needs them"
// Ours, printed from the slots below, definition: "Make the plan for getting finished products to every place that needs them, so that those who work on getting finished products to every place that needs them reach one result by a date, and each knows their part. The result it is meant to reach is stated by the forecast record and the sales order record. The work that gets there is stated by the procurement plan record. Who does each part is stated by the procurement plan record. By when each part is done is stated by the procurement plan record. The money and hours it may use are stated by the procurement plan record and landed cost, which activity 4.1.5.11 computes. What it takes for granted is stated by the forecast record and the procurement plan record. Whether it is on course is seen from dispatch attainment, which activity 4.1.5.8 computes. It is approved only by the decision rights record. It starts when a demand forecast is recorded, a destination is added, a partner is added or dispatch plan attainment falls below its line. It reads the forecast, sales order, lease, stock position, supplier, shipment, purchase order and relationship records. It is held to the function switch record. The supply chain agent performs it. It writes the procurement plan and inventory item records. It raises a storage facility request. It computes dispatch attainment, landed cost and capacity utilization."
export const e4_1_5: Element = {
  id: "4.1.5", level: 3, parent: E4_1,
  pcf_id: 17042,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: Shipment, words: "getting finished products to every place that needs them" }, {
    result: proposed([{ record: Forecast }, { record: SalesOrder }], TEMPLATE_DRAFT),
    work: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    who: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    cost: proposed([{ record: ProcurementPlan }, { computed: LandedCostComputation, from: E4_1_5_11 }], TEMPLATE_DRAFT),
    assumptions: proposed([{ record: Forecast }, { record: ProcurementPlan }], TEMPLATE_DRAFT),
    progress: proposed({ computed: DispatchAttainmentComputation, from: E4_1_5_8 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProcurementPlan, type: "stored", place: "inside" },
    { record: InventoryItem, type: "stored", place: "inside" },
    { record: DispatchAttainment, type: "computed", place: "inside", by: DispatchAttainmentComputation },
    { record: LandedCost, type: "computed", place: "inside", by: LandedCostComputation },
    { record: CapacityUtilization, type: "computed", place: "inside", by: CapacityUtilizationComputation },
    { record: StorageFacilityRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Forecast, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Lease, place: "inside" },
    { record: StockPosition, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Shipment, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: FunctionSwitchControl, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: DemandForecastRecorded },
    { kind: "event", ref: DestinationAdded },
    { kind: "event", ref: PartnerAdded },
    { kind: "event", ref: DispatchAttainmentBelowLine },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10252, name: "Maintain master data"
// APQC PCF 8.0, element 10252, definition: "Maintaining and preserving the master data plan for distribution requirements. Create a systematic collection of facts and figures regarding the distribution of the inventories. Maintain policies, processes, and tools covering the distribution function."
// Ours, printed from the slots below, name: "Maintain the information about each item the business holds and each place that holds it"
// Ours, printed from the slots below, definition: "Maintain the information about each item the business holds and each place that holds it, so that anyone who may see it can rely on what is on record about each item the business holds and each place that holds it. What it says is stated by the inventory item record. Where it comes from is stated by the product record and the lease record. What it is used for is stated by the procurement plan record and the shipment record. That it is right is shown by the stock count record. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because no rule for keeping or deleting it is written yet. It starts when a demand forecast is recorded, a destination is added, a partner is added or dispatch plan attainment falls below its line. It reads the inventory item and lease records. It is held to the function switch record. The supply chain agent performs it. It writes the inventory item record."
export const e4_1_5_1: Element = {
  id: "4.1.5.1", level: 4, parent: E4_1_5,
  pcf_id: 10252,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InformationTemplate, { of: InventoryItem, words: "each item the business holds and each place that holds it" }, {
    holds: proposed({ record: InventoryItem }, TEMPLATE_DRAFT),
    source: proposed([{ record: Product }, { record: Lease }], TEMPLATE_DRAFT),
    used_for: proposed([{ record: ProcurementPlan }, { record: Shipment }], TEMPLATE_DRAFT),
    correct: proposed({ record: StockCount }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no rule for keeping or deleting it is written yet" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: InventoryItem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: InventoryItem, place: "inside" },
    { record: Lease, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10253, name: "Determine finished goods inventory requirements at destination"
// APQC PCF 8.0, element 10253, definition: "Interact with the concerned person at the destination to validate the requirements and to avoid any miscommunication of information."
// Ours, printed from the slots below, name: "Determine the inventory of finished stock at each destination"
// Ours, printed from the slots below, definition: "Determine the inventory of finished stock at each destination, so that there is enough finished stock at each destination when it is needed, and no money sits in what is not. What is held, and how much, is stated by the procurement plan record. Its place is stated by the procurement plan record. What comes in and goes out is stated by the sales order record and the shipment record. When more is ordered is stated by the inventory item record. What it is worth is stated by the bill of materials record. That the count is right is shown by inventory accuracy, which activity 4.4.3.5 computes. It starts when a demand forecast is recorded, a destination is added, a partner is added or dispatch plan attainment falls below its line. It reads the forecast, sales order and relationship records. It is held to the function switch record. The supply chain agent performs it. It writes the procurement plan record."
export const e4_1_5_2: Element = {
  id: "4.1.5.2", level: 4, parent: E4_1_5,
  pcf_id: 10253,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.47), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InventoryTemplate, { of: InventoryItem, words: "finished stock at each destination" }, {
    what: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    where: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    moves: proposed([{ record: SalesOrder }, { record: Shipment }], TEMPLATE_DRAFT),
    reorder: proposed({ record: InventoryItem }, TEMPLATE_DRAFT),
    worth: proposed({ record: BillOfMaterials }, TEMPLATE_DRAFT),
    checked: proposed({ computed: InventoryAccuracyComputation, from: E4_4_3_5 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Forecast, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to validate the requirements and to avoid any miscommunication of information", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19555, name: "Determine product storage facility requirements"
// APQC PCF 8.0, element 19555, definition: "Evaluate constraints, needs, parameters, and conditions for physical storage and retrieval of components or products for future use or shipment in a storage facility within a certain timeframe."
// Ours, printed from the slots below, name: "Determine each requirement of the building that products are stored in"
// Ours, printed from the slots below, definition: "Determine each requirement of the building that products are stored in, so that whoever makes the building that products are stored in, and whoever checks it, mean the same thing by done. What must hold is stated by a storage facility request that activity 4.1.5.3 raises. Where it comes from is stated by the procurement plan record. What must meet it is stated by the lease record. By when it must hold is stated by a storage facility request that activity 4.1.5.3 raises. That it holds is shown by capacity utilization, which activity 4.1.5.12 computes. It is changed or dropped only by the decision rights record. It starts when the procurement plan record is written. It reads the procurement plan, lease and stock position records. It is held to the function switch record. The supply chain agent performs it. It raises a storage facility request."
export const e4_1_5_3: Element = {
  id: "4.1.5.3", level: 4, parent: E4_1_5,
  pcf_id: 19555,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: Lease, words: "the building that products are stored in" }, {
    must_hold: proposed({ request: StorageFacilityRequest, raised_by: E4_1_5_3 }, TEMPLATE_DRAFT),
    asked_by: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    met_by: proposed({ record: Lease }, TEMPLATE_DRAFT),
    due: proposed({ request: StorageFacilityRequest, raised_by: E4_1_5_3 }, TEMPLATE_DRAFT),
    check: proposed({ computed: CapacityUtilizationComputation, from: E4_1_5_12 }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: StorageFacilityRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: Lease, place: "inside" },
    { record: StockPosition, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10254, name: "Calculate requirements at destination"
// APQC PCF 8.0, element 10254, definition: "Interact with the concerned authority at the destination to reach a specific figure that correctly represents requirements."
// Ours, printed from the slots below, name: "Calculate the resources for topping up each destination's stock"
// Ours, printed from the slots below, definition: "Calculate the resources for topping up each destination's stock, so that the work of topping up each destination's stock is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by the procurement plan record. What is there is stated by stock position, which activity 4.4.3.1 computes. When it is needed is stated by the procurement plan record. Where it comes from is stated by the procurement plan record. What it costs is stated by landed cost, which activity 4.1.5.11 computes. What happens when there is not enough is stated by nothing, because no record says which destination goes short first. It starts when a demand forecast is recorded, a destination is added, a partner is added or dispatch plan attainment falls below its line. It reads the procurement plan and stock position records. It is held to the function switch record. The supply chain agent performs it. It writes the procurement plan record."
export const e4_1_5_4: Element = {
  id: "4.1.5.4", level: 4, parent: E4_1_5,
  pcf_id: 10254,
  verb: { generic: proposed("combine", TEMPLATE_DRAFT), content: proposed("calculate", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ResourceTemplate, { of: ProcurementPlan, words: "topping up each destination's stock" }, {
    what: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    have: proposed({ computed: StockPositionComputation, from: E4_4_3_1 }, TEMPLATE_DRAFT),
    when: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    from: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    cost: proposed({ computed: LandedCostComputation, from: E4_1_5_11 }, TEMPLATE_DRAFT),
    short: proposed({ none: "no record says which destination goes short first" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: StockPosition, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10255, name: "Calculate consolidation at source"
// APQC PCF 8.0, element 10255, definition: "Determining the aggregate volume of products/services consolidated at the source. Calculate the number of finished products that are ready to be delivered to the customers, particularly at one date."
// Ours, printed from the slots below, name: "Calculate the inventory of finished stock gathered in one place to be sent out together"
// Ours, printed from the slots below, definition: "Calculate the inventory of finished stock gathered in one place to be sent out together, so that there is enough finished stock gathered in one place to be sent out together when it is needed, and no money sits in what is not. What is held, and how much, is stated by the procurement plan record. Its place is stated by the procurement plan record. What comes in and goes out is stated by the production order record and the shipment record. When more is ordered is stated by the production order record. What it is worth is stated by the bill of materials record. That the count is right is shown by inventory accuracy, which activity 4.4.3.5 computes. It starts when a demand forecast is recorded, a destination is added, a partner is added or dispatch plan attainment falls below its line. It reads the procurement plan and stock position records. It is held to the function switch record. The supply chain agent performs it. It writes the procurement plan record."
export const e4_1_5_5: Element = {
  id: "4.1.5.5", level: 4, parent: E4_1_5,
  pcf_id: 10255,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("calculate", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InventoryTemplate, { of: Shipment, words: "finished stock gathered in one place to be sent out together" }, {
    what: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    where: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    moves: proposed([{ record: ProductionOrder }, { record: Shipment }], TEMPLATE_DRAFT),
    reorder: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    worth: proposed({ record: BillOfMaterials }, TEMPLATE_DRAFT),
    checked: proposed({ computed: InventoryAccuracyComputation, from: E4_4_3_5 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: StockPosition, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10256, name: "Manage collaborative replenishment planning"
// APQC PCF 8.0, element 10256, definition: "Administering the plan for collaborative replenishment of goods. Replenish inventory by creating a plan in case of faulty production."
// Ours, printed from the slots below, name: "Manage the plan for refilling stock together with suppliers and partners"
// Ours, printed from the slots below, definition: "Manage the plan for refilling stock together with suppliers and partners, so that those who work on refilling stock together with suppliers and partners reach one result by a date, and each knows their part. The result it is meant to reach is stated by the inventory item record. The work that gets there is stated by the procurement plan record. Who does each part is stated by the procurement plan record and the supplier record. By when each part is done is stated by the procurement plan record. The money and hours it may use are stated by the procurement plan record. What it takes for granted is stated by the forecast record and the supplier record. Whether it is on course is seen from stock position, which activity 4.4.3.1 computes. It is approved only by the decision rights record. It starts when a demand forecast is recorded, a destination is added, a partner is added or dispatch plan attainment falls below its line. It reads the procurement plan, supplier and relationship records. It is held to the function switch record. The supply chain agent performs it. It writes the procurement plan record."
export const e4_1_5_6: Element = {
  id: "4.1.5.6", level: 4, parent: E4_1_5,
  pcf_id: 10256,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: Supplier, words: "refilling stock together with suppliers and partners" }, {
    result: proposed({ record: InventoryItem }, TEMPLATE_DRAFT),
    work: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    who: proposed([{ record: ProcurementPlan }, { record: Supplier }], TEMPLATE_DRAFT),
    dates: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    cost: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    assumptions: proposed([{ record: Forecast }, { record: Supplier }], TEMPLATE_DRAFT),
    progress: proposed({ computed: StockPositionComputation, from: E4_4_3_1 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10258, name: "Calculate and optimize destination dispatch plan"
// APQC PCF 8.0, element 10258, definition: "Estimating the timing and duration of the delivery of the inventory from the source to the destination. Plan the logistic details of all the distribution routes and activities."
// Ours, printed from the slots below, name: "Calculate the schedule for sending products to each destination"
// Ours, printed from the slots below, definition: "Calculate the schedule for sending products to each destination, so that everyone and everything sending products to each destination needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the procurement plan record. When each item starts and ends is stated by the procurement plan record. Who and what each item needs is stated by the procurement plan record and the supplier record. What must come before what is stated by the procurement plan record. What gives way when two collide is stated by nothing, because no record says which destination goes first when there is not enough transport. An item is moved only by the decision rights record. It starts when a demand forecast is recorded, a destination is added, a partner is added or dispatch plan attainment falls below its line. It reads the procurement plan and supplier records. It is held to the function switch record. The supply chain agent performs it. It writes the procurement plan record."
export const e4_1_5_7: Element = {
  id: "4.1.5.7", level: 4, parent: E4_1_5,
  pcf_id: 10258,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.7, ["stable"]), content: proposed("calculate", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ScheduleTemplate, { of: Shipment, words: "sending products to each destination" }, {
    items: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    times: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    uses: proposed([{ record: ProcurementPlan }, { record: Supplier }], TEMPLATE_DRAFT),
    order: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    clash: proposed({ none: "no record says which destination goes first when there is not enough transport" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10259, name: "Manage dispatch plan attainment"
// APQC PCF 8.0, element 10259, definition: "Accomplishing the dispatch plan. Strictly follow the schedule, and adjust for deviations. Coordinate with the concerned authorities at various destinations."
// Ours, printed from the slots below, name: "Manage the performance of sending products on the planned dates"
// Ours, printed from the slots below, definition: "Manage the performance of sending products on the planned dates, so that where sending products on the planned dates falls short is seen while there is still time to act. What was expected is stated by the procurement plan record. What happened is stated by the shipment record. How far apart the two are is dispatch attainment, which activity 4.1.5.8 computes. Why they differ is stated by the shipment record. What is done about it is stated by the procurement plan record. It starts when the procurement plan record is written. It reads the procurement plan and shipment records. It is held to the function switch record. The supply chain agent performs it. It computes dispatch attainment."
export const e4_1_5_8: Element = {
  id: "4.1.5.8", level: 4, parent: E4_1_5,
  pcf_id: 10259,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: Shipment, words: "sending products on the planned dates" }, {
    expected: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    happened: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    gap: proposed({ computed: DispatchAttainmentComputation, from: E4_1_5_8 }, TEMPLATE_DRAFT),
    causes: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    answer: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DispatchAttainment, type: "computed", place: "inside", by: DispatchAttainmentComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: Shipment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10260, name: "Calculate and optimize destination load plans"
// APQC PCF 8.0, element 10260, definition: "Evaluating the plans for delivering loads to destinations. Create a systematic plan that specifies the load plans for every single destination."
// Ours, printed from the slots below, name: "Calculate the plan for filling each vehicle that leaves for a destination"
// Ours, printed from the slots below, definition: "Calculate the plan for filling each vehicle that leaves for a destination, so that those who work on filling each vehicle that leaves for a destination reach one result by a date, and each knows their part. The result it is meant to reach is stated by the procurement plan record. The work that gets there is stated by the procurement plan record. Who does each part is stated by the procurement plan record. By when each part is done is stated by the procurement plan record. The money and hours it may use are stated by landed cost, which activity 4.1.5.11 computes. What it takes for granted is stated by the inventory item record. Whether it is on course is seen from the shipment record. It is approved only by the decision rights record. It starts when the inventory item record is written. It reads the procurement plan and inventory item records. It is held to the function switch record. The supply chain agent performs it. It writes the procurement plan record."
export const e4_1_5_9: Element = {
  id: "4.1.5.9", level: 4, parent: E4_1_5,
  pcf_id: 10260,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("calculate", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PlanTemplate, { of: InventoryItem, words: "filling each vehicle that leaves for a destination" }, {
    result: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    work: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    who: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    cost: proposed({ computed: LandedCostComputation, from: E4_1_5_11 }, TEMPLATE_DRAFT),
    assumptions: proposed({ record: InventoryItem }, TEMPLATE_DRAFT),
    progress: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: InventoryItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10261, name: "Manage partner load plan"
// APQC PCF 8.0, element 10261, definition: "Administering the load plan for partners. Manage the delivery, and dispatch from the source to the partners."
// Ours, printed from the slots below, name: "Manage the plan for the loads sent to and carried by partners"
// Ours, printed from the slots below, definition: "Manage the plan for the loads sent to and carried by partners, so that those who work on the loads sent to and carried by partners reach one result by a date, and each knows their part. The result it is meant to reach is stated by the procurement plan record. The work that gets there is stated by the procurement plan record. Who does each part is stated by the supplier record and the procurement plan record. By when each part is done is stated by the procurement plan record. The money and hours it may use are stated by landed cost, which activity 4.1.5.11 computes. What it takes for granted is stated by the supplier record and the inventory item record. Whether it is on course is seen from the shipment record. It is approved only by the decision rights record. It starts when the inventory item record is written. It reads the procurement plan, supplier and inventory item records. It is held to the function switch record. The supply chain agent performs it. It writes the procurement plan record."
export const e4_1_5_10: Element = {
  id: "4.1.5.10", level: 4, parent: E4_1_5,
  pcf_id: 10261,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PlanTemplate, { of: Supplier, words: "the loads sent to and carried by partners" }, {
    result: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    work: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    who: proposed([{ record: Supplier }, { record: ProcurementPlan }], TEMPLATE_DRAFT),
    dates: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    cost: proposed({ computed: LandedCostComputation, from: E4_1_5_11 }, TEMPLATE_DRAFT),
    assumptions: proposed([{ record: Supplier }, { record: InventoryItem }], TEMPLATE_DRAFT),
    progress: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: InventoryItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10262, name: "Manage cost of supply"
// APQC PCF 8.0, element 10262, definition: "Managing all expenses to provide products/services in the market. Estimate the overall cost of supplying of products/inventory, including the cost distributing it through various partners and channels. Consider the cost of all the logistical processes that occur from the moment a product is ready to be dispatched to the time it reaches the destination."
// Ours, printed from the slots below, name: "Manage the cost of getting each item to where it is needed"
// Ours, printed from the slots below, definition: "Manage the cost of getting each item to where it is needed, so that the business knows what getting each item to where it is needed really takes, and whether it is worth it. The amount is stated by landed cost, which activity 4.1.5.11 computes. What makes it go up or down is stated by the purchase order record and the shipment record. What it buys is stated by the shipment record. What it is charged to is stated by the ledger account record. What is done about it is stated by the distribution network decision. It starts when a demand forecast is recorded, a destination is added, a partner is added or dispatch plan attainment falls below its line. It reads the purchase order and shipment records. It is held to the function switch record. The supply chain agent performs it. It computes landed cost."
export const e4_1_5_11: Element = {
  id: "4.1.5.11", level: 4, parent: E4_1_5,
  pcf_id: 10262,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CostTemplate, { of: Shipment, words: "getting each item to where it is needed" }, {
    amount: proposed({ computed: LandedCostComputation, from: E4_1_5_11 }, TEMPLATE_DRAFT),
    cause: proposed([{ record: PurchaseOrder }, { record: Shipment }], TEMPLATE_DRAFT),
    buys: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    charged_to: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    answer: proposed({ decision: DistributionNetworkDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LandedCost, type: "computed", place: "inside", by: LandedCostComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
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

// APQC PCF 8.0, element 10263, name: "Manage capacity utilization"
// APQC PCF 8.0, element 10263, definition: "Determining the capacity utilization of the organization's production process. Realize the extent to which an enterprise uses its installed productive capacity (i.e., the relationship between output and the potential output if capacity was fully used)."
// Ours, printed from the slots below, name: "Track each metric of the use of storage space and transport"
// Ours, printed from the slots below, definition: "Track each metric of the use of storage space and transport, so that how the use of storage space and transport is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by stock position, which activity 4.4.3.1 computes and the shipment record. It is worked out by the metric record. The latest reading is capacity utilization, which activity 4.1.5.12 computes. Later readings are compared with the metric reading record. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when a demand forecast is recorded, a destination is added, a partner is added or dispatch plan attainment falls below its line. It reads the lease, stock position and shipment records. It is held to the function switch record. The supply chain agent performs it. It computes capacity utilization."
export const e4_1_5_12: Element = {
  id: "4.1.5.12", level: 4, parent: E4_1_5,
  pcf_id: 10263,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.52), content: proposed("track", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: Lease, words: "the use of storage space and transport" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed([{ computed: StockPositionComputation, from: E4_4_3_1 }, { record: Shipment }], TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ computed: CapacityUtilizationComputation, from: E4_1_5_12 }, TEMPLATE_DRAFT),
    baseline: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CapacityUtilization, type: "computed", place: "inside", by: CapacityUtilizationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Lease, place: "inside" },
    { record: StockPosition, place: "inside" },
    { record: Shipment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
