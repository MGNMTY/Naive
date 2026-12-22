// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E4, E4_1, E4_1_4 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { ProductionNetworkModelComputation } from "../../metamodel/owed-computations.ts";
import { FunctionSwitchControl } from "../../metamodel/owed-controls.ts";
import { MasterProductionScheduleDocument } from "../../metamodel/owed-documents.ts";
import { AvailableToPromise, ProductionNetworkModel, ProductionStrategy, StockPosition } from "../../metamodel/owed-records.ts";
import { SupplyChainAgent } from "../../metamodel/owed-roles.ts";
import { ConstrainedMaterialsPlanAccepted, DemandForecastAccepted, ShortHorizonWeekEnded } from "../../metamodel/owed-triggers.ts";
import { BillOfMaterials } from "../../../records/types/bill-of-materials.record.ts";
import { Forecast } from "../../../records/types/forecast.record.ts";
import { ProcurementPlan } from "../../../records/types/procurement-plan.record.ts";
import { ProductionOrder } from "../../../records/types/production-order.record.ts";

// APQC PCF 8.0, element 10224, name: "Create and manage master production schedule"
// APQC PCF 8.0, element 10224, definition: "Taking care of the master production plan. The master production includes creation and implementation of the site-level production plan, as well as management of the inventory that is currently in the production process."
export const e4_1_4: Element = {
  id: "4.1.4", level: 3, parent: E4_1,
  pcf_id: 10224,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: ProductionOrder, type: "stored", place: "inside" },
    { record: ProductionNetworkModel, type: "computed", place: "inside", by: ProductionNetworkModelComputation },
    { record: MasterProductionScheduleDocument, type: "compiled", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Forecast, place: "inside" },
    { record: ProcurementPlan, place: "inside" },
    { record: ProductionStrategy, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
    { record: StockPosition, place: "inside" },
    { record: AvailableToPromise, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: ProductionStrategy, source: E4 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: DemandForecastAccepted },
    { kind: "event", ref: ConstrainedMaterialsPlanAccepted },
    { kind: "schedule", ref: ShortHorizonWeekEnded },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20023, name: "Model production network to enable simulation and optimization"
// APQC PCF 8.0, element 20023, definition: "Create representative logical system that provides the framework to attain strategic objectives based on resources, product volumes, and processes. Provides the general sequential flow and capacity requirement relationships among raw materials, parts, resources, finished products, and product families."
export const e4_1_4_1: Element = {
  id: "4.1.4.1", level: 4, parent: E4_1_4,
  pcf_id: 20023,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("model", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ProductionNetworkModel, type: "computed", place: "inside", by: ProductionNetworkModelComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductionStrategy, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("enable simulation", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20024, name: "Create master production schedule"
// APQC PCF 8.0, element 20024, definition: "Creating the plan for internal activities such as production, inventory, and staffing. Include forecasted quantity of items to produce based on inputs from sales planning, demand planning/forecasting, and supply chain partners."
export const e4_1_4_2: Element = {
  id: "4.1.4.2", level: 4, parent: E4_1_4,
  pcf_id: 20024,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: ProductionOrder, type: "stored", place: "inside" },
    { record: MasterProductionScheduleDocument, type: "compiled", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Forecast, place: "inside" },
    { record: ProcurementPlan, place: "inside" },
    { record: StockPosition, place: "inside" },
    { record: ProductionNetworkModel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: ProductionStrategy, source: E4_1_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 17041, name: "Maintain master production schedule"
// APQC PCF 8.0, element 17041, definition: "Supervising and overseeing the plan for internal activities such as production, inventory, and staffing. Set the quantity of items to produce each week of a short-range planning horizon."
export const e4_1_4_3: Element = {
  id: "4.1.4.3", level: 4, parent: E4_1_4,
  pcf_id: 17041,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: ProductionOrder, type: "stored", place: "inside" },
    { record: MasterProductionScheduleDocument, type: "compiled", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductionOrder, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: ProcurementPlan, place: "inside" },
    { record: StockPosition, place: "inside" },
    { record: AvailableToPromise, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: ProductionStrategy, source: E4_1_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
