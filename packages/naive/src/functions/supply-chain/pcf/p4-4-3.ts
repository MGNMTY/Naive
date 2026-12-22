// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E4_4, E4_4_3, E4_4_4 } from "./handles.ts";
import { E13_1_4, E13_1_5, E13_7_3, E13_8_5, E13_8_6, E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { E5_4_3 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { InventoryAccuracyComputation, ProductAvailabilityComputation, StockPositionComputation, ThirdPartyPerformanceComputation } from "../../metamodel/owed-computations.ts";
import { FunctionSwitchControl } from "../../metamodel/owed-controls.ts";
import { InventoryAccuracy, ProductAvailability, StockPosition, ThirdPartyPerformance } from "../../metamodel/owed-records.ts";
import { SupplyChainAgent } from "../../metamodel/owed-roles.ts";
import { DeliveryArrived, SalesOrderAccepted, StockCountDue } from "../../metamodel/owed-triggers.ts";
import { InventoryItem } from "../../../records/types/inventory-item.record.ts";
import { Lot } from "../../../records/types/lot.record.ts";
import { ProcurementPlan } from "../../../records/types/procurement-plan.record.ts";
import { ProductionOrder } from "../../../records/types/production-order.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { Shipment } from "../../../records/types/shipment.record.ts";
import { StockCount } from "../../../records/types/stock-count.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 10340, name: "Operate warehousing"
// APQC PCF 8.0, element 10340, definition: "Tracking the inventory deployment. Accept and store products. Ship the products. Measure the accuracy of the inventory. Assess the performance of the outsourced logistics activities. Suggested KPIs"
export const e4_4_3: Element = {
  id: "4.4.3", level: 3, parent: E4_4,
  pcf_id: 10340,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("operate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E13_7_3,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E4_4_4,"kind":"input"},{"to":E13_1_4,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E5_4_3,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_8_5,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10353, name: "Manage and track inventory deployment"
// APQC PCF 8.0, element 10353, definition: "Tracking the logistical act of delivering or releasing an inventory item or entity to targeted end users. Track how much inventory has been deployed at all the distribution centers, individually."
export const e4_4_3_1: Element = {
  id: "4.4.3.1", level: 4, parent: E4_4_3,
  pcf_id: 10353,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("deploy", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10354, name: "Receive, inspect, and store inbound deliveries"
// APQC PCF 8.0, element 10354, definition: "Coordinating the incoming inbound materials/products. Accept the delivery of these materials and the subsequent storage. Track them at the warehouse/distribution center."
export const e4_4_3_2: Element = {
  id: "4.4.3.2", level: 4, parent: E4_4_3,
  pcf_id: 10354,
  verb: { generic: hole("not derived yet"), content: proposed("receive", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Shipment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Shipment, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: InventoryItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10355, name: "Track product availability"
// APQC PCF 8.0, element 10355, definition: "Keeping track of the availability of different materials/products at the warehouse and distribution centers."
export const e4_4_3_3: Element = {
  id: "4.4.3.3", level: 4, parent: E4_4_3,
  pcf_id: 10355,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.64), content: proposed("track", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ProductAvailability, type: "computed", place: "inside", by: ProductAvailabilityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StockPosition, place: "inside" },
    { record: InventoryItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10356, name: "Pick, pack, and ship product for delivery"
// APQC PCF 8.0, element 10356, definition: "Packing and shipping the product to deliver to the customer. Take care of the internal and external packaging of the products in order to ensure safe transportation of the products from the warehouse to delivery locations. Notify the ERP system and/or Accounts Receivable Dept."
export const e4_4_3_4: Element = {
  id: "4.4.3.4", level: 4, parent: E4_4_3,
  pcf_id: 10356,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.49), content: proposed("pick", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Shipment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SalesOrder, place: "inside" },
    { record: StockPosition, place: "inside" },
    { record: Lot, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure safe transportation of the products from the warehouse to delivery locations", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10357, name: "Track inventory accuracy"
// APQC PCF 8.0, element 10357, definition: "Monitoring any discrepancies between electronic records that represent the inventory and the physical state of the inventory. Look for discrepancies such as phantom inventory, which includes products that an inventory accounting system considers to be available at the storage location but are not actually available."
export const e4_4_3_5: Element = {
  id: "4.4.3.5", level: 4, parent: E4_4_3,
  pcf_id: 10357,
  verb: { generic: hole("not derived yet"), content: proposed("track", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10358, name: "Track third-party logistics storage and shipping performance"
// APQC PCF 8.0, element 10358, definition: "Keeping a track on the storage and shipping performance of third-party agencies. Monitor logistics storage and shipping performance for third-party agencies. Use measures such as a logistics scoreboard, activity-based costing, economic value analysis, and balanced scorecards."
export const e4_4_3_6: Element = {
  id: "4.4.3.6", level: 4, parent: E4_4_3,
  pcf_id: 10358,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.63), content: proposed("track", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10359, name: "Manage physical finished goods inventory"
// APQC PCF 8.0, element 10359, definition: "Administering the movement of the finished products that are processed by the organization through its warehouses. Track goods through the use of systems such as barcodes in order to monitor the volumes available, quantity of out- flowing goods, remaining shelf life of the product, etc.--ultimately, to best manage the warehouse capacity."
export const e4_4_3_7: Element = {
  id: "4.4.3.7", level: 4, parent: E4_4_3,
  pcf_id: 10359,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: StockCount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: InventoryItem, place: "inside" },
    { record: Lot, place: "inside" },
    { record: StockPosition, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20957, name: "Manage warehouse transfers"
// APQC PCF 8.0, element 20957, definition: "Shipping items from one warehouse to another in a multi-warehouse environment. A warehouse transfer is typically handled electronically in a system designed to replicate the physical processes involved with transferring items from one warehouse to another."
export const e4_4_3_8: Element = {
  id: "4.4.3.8", level: 4, parent: E4_4_3,
  pcf_id: 20957,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Shipment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StockPosition, place: "inside" },
    { record: ProcurementPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: proposed(["one warehouse to another in a multi - warehouse environment"], DEFINITION_CUE, 0.72),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
