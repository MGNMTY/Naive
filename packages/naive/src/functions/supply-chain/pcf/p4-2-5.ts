// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E4_1_1, E4_2, E4_2_1, E4_2_2, E4_2_3, E4_2_5 } from "./handles.ts";
import { E13_7_3, E13_8_5, E13_8_6, E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { E12_4_4 } from "../../external-relationships/pcf/handles.ts";
import { E11_1_2, E11_4_5 } from "../../risk-and-compliance/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { DeliveredQualityComputation, SupplierPerformanceComputation } from "../../metamodel/owed-computations.ts";
import { FunctionSwitchControl } from "../../metamodel/owed-controls.ts";
import { SupplierStatusDecision } from "../../metamodel/owed-decisions.ts";
import { DeliveredQuality, StockPosition, SupplierPerformance } from "../../metamodel/owed-records.ts";
import { Founder, SupplyChainAgent } from "../../metamodel/owed-roles.ts";
import { DeliveryLate, DeliveryRejected, FreeStockAtReorderPoint, SupplierReviewDue } from "../../metamodel/owed-triggers.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Inspection } from "../../../records/types/inspection.record.ts";
import { InventoryItem } from "../../../records/types/inventory-item.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { Requisition } from "../../../records/types/requisition.record.ts";
import { Shipment } from "../../../records/types/shipment.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 10280, name: "Manage suppliers"
// APQC PCF 8.0, element 10280, definition: "Collecting and analyzing new information in order to track and rate suppliers through a supplier information management system."
export const e4_2_5: Element = {
  id: "4.2.5", level: 3, parent: E4_2,
  pcf_id: 10280,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.26), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: proposed("track", DEFINITION_CUE, 0.88, ["grounded"]),
  arrows: proposed([{"to":E4_2_3,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E4_2_1,"kind":"input"},{"to":E4_2_2,"kind":"input"},{"to":E4_1_1,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E11_1_2,"kind":"input"},{"to":E11_4_5,"kind":"input"},{"to":E12_4_4,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10299, name: "Monitor/Manage supplier information"
// APQC PCF 8.0, element 10299, definition: "Examining procurement and vendor performance. Report delivery timing and the quality of the materials procured through different vendors."
export const e4_2_5_1: Element = {
  id: "4.2.5.1", level: 4, parent: E4_2_5,
  pcf_id: 10299,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("informate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Supplier, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Supplier, place: "inside" },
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

// APQC PCF 8.0, element 10300, name: "Prepare/Analyze procurement and supplier performance"
// APQC PCF 8.0, element 10300, definition: "Assisting the production and inventory processes through the information and reports created. Use the information and metrics of the procurement and vendor performance to enhance or improve the production process."
export const e4_2_5_2: Element = {
  id: "4.2.5.2", level: 4, parent: E4_2_5,
  pcf_id: 10300,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.64), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to enhance or improve the production process", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10301, name: "Support inventory and production processes"
// APQC PCF 8.0, element 10301, definition: "Support inventory and production processes by analyzing impact of procurement decisions and collaborating to constantly improve. (For example, perhaps minimum order requirements could be negotiated to be lower, to reduce excessive inventory and make production more flexible.)"
export const e4_2_5_3: Element = {
  id: "4.2.5.3", level: 4, parent: E4_2_5,
  pcf_id: 10301,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("support", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Requisition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StockPosition, place: "inside" },
    { record: InventoryItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "event", ref: FreeStockAtReorderPoint }], CONTRACT_CHOICE),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10302, name: "Monitor quality of product delivered"
// APQC PCF 8.0, element 10302, definition: "Track the performance of the suppliers on product quality. Use this information to further improve sourcing and supplier performance."
export const e4_2_5_4: Element = {
  id: "4.2.5.4", level: 4, parent: E4_2_5,
  pcf_id: 10302,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.67), content: proposed("deliver", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: DeliveredQuality, type: "computed", place: "inside", by: DeliveredQualityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Inspection, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
