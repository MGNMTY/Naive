// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E10_1_4, E10_3, E10_3_1, E10_3_2, E10_3_3 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { MaintenanceForecastComputation } from "../../metamodel/owed-computations.ts";
import { MaintenanceForecast } from "../../metamodel/owed-records.ts";
import { ReplaceInsteadOfRepairRequest } from "../../metamodel/owed-requests.ts";
import { AssetsAgent } from "../../metamodel/owed-roles.ts";
import { AssetRegistered, MaintenanceForecastChanged, PeriodStarted } from "../../metamodel/owed-triggers.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Lease } from "../../../records/types/lease.record.ts";
import { MaintenancePlan } from "../../../records/types/maintenance-plan.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { WorkOrder } from "../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 19239, name: "Plan asset maintenance"
// APQC PCF 8.0, element 19239, definition: "Ensuring that necessary resources are available and tasks are prioritized accordingly through planning. Provide strategies and policies that identify tasks that need to be completed, and the resources necessary to fulfill those tasks."
export const e10_3_1: Element = {
  id: "10.3.1", level: 3, parent: E10_3,
  pcf_id: 19239,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("plan", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: MaintenancePlan, type: "stored", place: "inside" },
    { record: MaintenanceForecast, type: "computed", place: "inside", by: MaintenanceForecastComputation },
    { record: ReplaceInsteadOfRepairRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: WorkOrder, place: "inside" },
    { record: Lease, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Budget, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: AssetRegistered },
    { kind: "schedule", ref: PeriodStarted },
    { kind: "event", ref: MaintenanceForecastChanged },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to fulfill those tasks", DEFINITION_CUE, 0.75, ["grounded"]),
  arrows: proposed([{"to":E10_3_2,"kind":"control"},{"to":E10_3_3,"kind":"control"},{"to":E10_1_4,"kind":"control"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 19240, name: "Develop maintenance strategies"
// APQC PCF 8.0, element 19240, definition: "Creating goals and agendas to better realize the success of the maintenance policies that have been put into place."
export const e10_3_1_1: Element = {
  id: "10.3.1.1", level: 4, parent: E10_3_1,
  pcf_id: 19240,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: MaintenancePlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: WorkOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10967, name: "Analyze assets and predict maintenance requirements"
// APQC PCF 8.0, element 10967, definition: "Evaluating assets in order to project future requirements for maintenance. Evaluate the present working condition of assets. Determine the future maintenance requirements of assets."
export const e10_3_1_2: Element = {
  id: "10.3.1.2", level: 4, parent: E10_3_1,
  pcf_id: 10967,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: MaintenanceForecast, type: "computed", place: "inside", by: MaintenanceForecastComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: WorkOrder, place: "inside" },
    { record: MaintenancePlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19241, name: "Specify maintenance policies"
// APQC PCF 8.0, element 19241, definition: "Communicating policies in regards to asset maintenance. Provide a clear set of procedures and policies that outline what will be involved in the maintenance process."
export const e10_3_1_3: Element = {
  id: "10.3.1.3", level: 4, parent: E10_3_1,
  pcf_id: 19241,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("specify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: MaintenancePlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MaintenancePlan, place: "inside" },
    { record: Lease, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10968, name: "Integrate preventive maintenance into operations schedule"
// APQC PCF 8.0, element 10968, definition: "Devising a methodology and procedure for assimilating the works of planned maintenance into the schedule scheme for the processing of finished products that utilizes the same machinery."
export const e10_3_1_4: Element = {
  id: "10.3.1.4", level: 4, parent: E10_3_1,
  pcf_id: 10968,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.69), content: proposed("integrate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: MaintenancePlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MaintenancePlan, place: "inside" },
    { record: MaintenanceForecast, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19242, name: "Identify work management tasks & priorities"
// APQC PCF 8.0, element 19242, definition: "Identifying the steps needed for asset maintenance. List out the those tasks that are involved in completing this process. Prioritize the tasks that are created."
export const e10_3_1_5: Element = {
  id: "10.3.1.5", level: 4, parent: E10_3_1,
  pcf_id: 19242,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: MaintenancePlan, type: "stored", place: "inside" },
    { record: ReplaceInsteadOfRepairRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MaintenancePlan, place: "inside" },
    { record: MaintenanceForecast, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: WorkOrder, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E10_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19243, name: "Conduct resource planning"
// APQC PCF 8.0, element 19243, definition: "Analyzing workload needs in relation to asset maintenance and plan resources around those needs."
export const e10_3_1_6: Element = {
  id: "10.3.1.6", level: 4, parent: E10_3_1,
  pcf_id: 19243,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("plan", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: MaintenancePlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MaintenancePlan, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19244, name: "Create work plans"
// APQC PCF 8.0, element 19244, definition: "Creating procedures on how to maintain assets."
export const e10_3_1_7: Element = {
  id: "10.3.1.7", level: 4, parent: E10_3_1,
  pcf_id: 19244,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: MaintenancePlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: MaintenancePlan, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
