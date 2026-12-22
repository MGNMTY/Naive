// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E4_1, E4_1_5 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { CapacityUtilizationComputation, DispatchAttainmentComputation, LandedCostComputation } from "../../metamodel/owed-computations.ts";
import { FunctionSwitchControl } from "../../metamodel/owed-controls.ts";
import { CapacityUtilization, DispatchAttainment, LandedCost, Relationship, StockPosition } from "../../metamodel/owed-records.ts";
import { StorageFacilityRequest } from "../../metamodel/owed-requests.ts";
import { SupplyChainAgent } from "../../metamodel/owed-roles.ts";
import { DemandForecastRecorded, DestinationAdded, DispatchAttainmentBelowLine, PartnerAdded } from "../../metamodel/owed-triggers.ts";
import { Forecast } from "../../../records/types/forecast.record.ts";
import { InventoryItem } from "../../../records/types/inventory-item.record.ts";
import { Lease } from "../../../records/types/lease.record.ts";
import { ProcurementPlan } from "../../../records/types/procurement-plan.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { Shipment } from "../../../records/types/shipment.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 17042, name: "Plan distribution requirements"
// APQC PCF 8.0, element 17042, definition: "Maintaining master data of finished products and inventory. Identify the requirements of finished products at the destination, as well as partner requirements. Calculate the consolidation at source. Manage replenishment planning. Create and administer a dispatch plan. Calculate load plans for destinations and partners. Manage the cost of supplying these products. Ensure effective utilization of capacity."
export const e4_1_5: Element = {
  id: "4.1.5", level: 3, parent: E4_1,
  pcf_id: 17042,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("plan", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10252, name: "Maintain master data"
// APQC PCF 8.0, element 10252, definition: "Maintaining and preserving the master data plan for distribution requirements. Create a systematic collection of facts and figures regarding the distribution of the inventories. Maintain policies, processes, and tools covering the distribution function."
export const e4_1_5_1: Element = {
  id: "4.1.5.1", level: 4, parent: E4_1_5,
  pcf_id: 10252,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: InventoryItem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: InventoryItem, place: "inside" },
    { record: Lease, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10253, name: "Determine finished goods inventory requirements at destination"
// APQC PCF 8.0, element 10253, definition: "Interact with the concerned person at the destination to validate the requirements and to avoid any miscommunication of information."
export const e4_1_5_2: Element = {
  id: "4.1.5.2", level: 4, parent: E4_1_5,
  pcf_id: 10253,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.47), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Forecast, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to validate the requirements and to avoid any miscommunication of information", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19555, name: "Determine product storage facility requirements"
// APQC PCF 8.0, element 19555, definition: "Evaluate constraints, needs, parameters, and conditions for physical storage and retrieval of components or products for future use or shipment in a storage facility within a certain timeframe."
export const e4_1_5_3: Element = {
  id: "4.1.5.3", level: 4, parent: E4_1_5,
  pcf_id: 19555,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: StorageFacilityRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: Lease, place: "inside" },
    { record: StockPosition, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10254, name: "Calculate requirements at destination"
// APQC PCF 8.0, element 10254, definition: "Interact with the concerned authority at the destination to reach a specific figure that correctly represents requirements."
export const e4_1_5_4: Element = {
  id: "4.1.5.4", level: 4, parent: E4_1_5,
  pcf_id: 10254,
  verb: { generic: hole("not derived yet"), content: proposed("calculate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: StockPosition, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10255, name: "Calculate consolidation at source"
// APQC PCF 8.0, element 10255, definition: "Determining the aggregate volume of products/services consolidated at the source. Calculate the number of finished products that are ready to be delivered to the customers, particularly at one date."
export const e4_1_5_5: Element = {
  id: "4.1.5.5", level: 4, parent: E4_1_5,
  pcf_id: 10255,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("calculate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: StockPosition, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10256, name: "Manage collaborative replenishment planning"
// APQC PCF 8.0, element 10256, definition: "Administering the plan for collaborative replenishment of goods. Replenish inventory by creating a plan in case of faulty production."
export const e4_1_5_6: Element = {
  id: "4.1.5.6", level: 4, parent: E4_1_5,
  pcf_id: 10256,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("plan", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10258, name: "Calculate and optimize destination dispatch plan"
// APQC PCF 8.0, element 10258, definition: "Estimating the timing and duration of the delivery of the inventory from the source to the destination. Plan the logistic details of all the distribution routes and activities."
export const e4_1_5_7: Element = {
  id: "4.1.5.7", level: 4, parent: E4_1_5,
  pcf_id: 10258,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.7, ["stable"]), content: proposed("calculate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10259, name: "Manage dispatch plan attainment"
// APQC PCF 8.0, element 10259, definition: "Accomplishing the dispatch plan. Strictly follow the schedule, and adjust for deviations. Coordinate with the concerned authorities at various destinations."
export const e4_1_5_8: Element = {
  id: "4.1.5.8", level: 4, parent: E4_1_5,
  pcf_id: 10259,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: DispatchAttainment, type: "computed", place: "inside", by: DispatchAttainmentComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: Shipment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10260, name: "Calculate and optimize destination load plans"
// APQC PCF 8.0, element 10260, definition: "Evaluating the plans for delivering loads to destinations. Create a systematic plan that specifies the load plans for every single destination."
export const e4_1_5_9: Element = {
  id: "4.1.5.9", level: 4, parent: E4_1_5,
  pcf_id: 10260,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("calculate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: InventoryItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10261, name: "Manage partner load plan"
// APQC PCF 8.0, element 10261, definition: "Administering the load plan for partners. Manage the delivery, and dispatch from the source to the partners."
export const e4_1_5_10: Element = {
  id: "4.1.5.10", level: 4, parent: E4_1_5,
  pcf_id: 10261,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: InventoryItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10262, name: "Manage cost of supply"
// APQC PCF 8.0, element 10262, definition: "Managing all expenses to provide products/services in the market. Estimate the overall cost of supplying of products/inventory, including the cost distributing it through various partners and channels. Consider the cost of all the logistical processes that occur from the moment a product is ready to be dispatched to the time it reaches the destination."
export const e4_1_5_11: Element = {
  id: "4.1.5.11", level: 4, parent: E4_1_5,
  pcf_id: 10262,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: LandedCost, type: "computed", place: "inside", by: LandedCostComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PurchaseOrder, place: "inside" },
    { record: Shipment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10263, name: "Manage capacity utilization"
// APQC PCF 8.0, element 10263, definition: "Determining the capacity utilization of the organization's production process. Realize the extent to which an enterprise uses its installed productive capacity (i.e., the relationship between output and the potential output if capacity was fully used)."
export const e4_1_5_12: Element = {
  id: "4.1.5.12", level: 4, parent: E4_1_5,
  pcf_id: 10263,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.52), content: proposed("utilizate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CapacityUtilization, type: "computed", place: "inside", by: CapacityUtilizationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Lease, place: "inside" },
    { record: StockPosition, place: "inside" },
    { record: Shipment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
