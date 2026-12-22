// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E10, E10_2, E10_2_4 } from "./handles.ts";
import { E13_3_2, E13_3_3, E13_7_3 } from "../../capabilities/pcf/handles.ts";
import { E9_3_3, E9_4_2 } from "../../finance/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { ConstructionProgressComputation } from "../../metamodel/owed-computations.ts";
import { ConstructionPlan, ConstructionProgress } from "../../metamodel/owed-records.ts";
import { ReportHazardRequest } from "../../metamodel/owed-requests.ts";
import { AssetsAgent } from "../../metamodel/owed-roles.ts";
import { ConstructionInspectionDue, ConstructionMilestoneReached, WorkOrderFinished } from "../../metamodel/owed-triggers.ts";
import { AccessGrant } from "../../../records/types/access-grant.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Permit } from "../../../records/types/permit.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { WorkOrder } from "../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 19224, name: "Manage asset construction"
// APQC PCF 8.0, element 19224, definition: "Overseeing the performance and quality of work. Assure that records are maintained throughout the construction process. Adhere to all safety, security, and access regulations set forth by the organization and all government standards."
export const e10_2_4: Element = {
  id: "10.2.4", level: 3, parent: E10_2,
  pcf_id: 19224,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: FixedAsset, type: "stored", place: "inside" },
    { record: WorkOrder, type: "stored", place: "inside" },
    { record: Permit, type: "stored", place: "inside" },
    { record: AccessGrant, type: "stored", place: "inside" },
    { record: ConstructionProgress, type: "computed", place: "inside", by: ConstructionProgressComputation },
    { record: ReportHazardRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: ConstructionPlan, place: "inside" },
    { record: Permit, place: "inside" },
    { record: WorkOrder, place: "inside" },
    { record: Risk, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: Permit, source: E10 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ConstructionMilestoneReached },
    { kind: "schedule", ref: ConstructionInspectionDue },
    { kind: "event", ref: WorkOrderFinished },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E13_7_3,"kind":"input"},{"to":E9_3_3,"kind":"input"},{"to":E9_4_2,"kind":"input"},{"to":E13_3_2,"kind":"input"},{"to":E13_3_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 19225, name: "Monitor work performance"
// APQC PCF 8.0, element 19225, definition: "Monitoring construction to ensure that all regulatory laws are being adhered to, that all work is being performed in a timely manner, and that quality assurance is met at all steps of the construction process."
export const e10_2_4_1: Element = {
  id: "10.2.4.1", level: 4, parent: E10_2_4,
  pcf_id: 19225,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Permit, type: "stored", place: "inside" },
    { record: ConstructionProgress, type: "computed", place: "inside", by: ConstructionProgressComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConstructionPlan, place: "inside" },
    { record: WorkOrder, place: "inside" },
    { record: Permit, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Permit, source: E10_2_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19226, name: "Undertake construction quality control"
// APQC PCF 8.0, element 19226, definition: "Implementing a checks and balances system to verify that the construction was performed correctly. Rework when errors are found."
export const e10_2_4_2: Element = {
  id: "10.2.4.2", level: 4, parent: E10_2_4,
  pcf_id: 19226,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.32), content: proposed("undertake", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: WorkOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConstructionPlan, place: "inside" },
    { record: WorkOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to verify", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19227, name: "Create work and asset records"
// APQC PCF 8.0, element 19227, definition: "Implementing records to include all construction work that has been performed. Include all new or modified construction, and any construction or regulatory issues that might have occurred."
export const e10_2_4_3: Element = {
  id: "10.2.4.3", level: 4, parent: E10_2_4,
  pcf_id: 19227,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: FixedAsset, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConstructionPlan, place: "inside" },
    { record: WorkOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19228, name: "Manage safety, security, and access to sites"
// APQC PCF 8.0, element 19228, definition: "Ensuring that safety, security, and access is maintained. Provide a workplace that meets and exceeds all local, state, and federal guidelines. Provide security and access to the building site as set forth by safety and organizational guidelines."
export const e10_2_4_4: Element = {
  id: "10.2.4.4", level: 4, parent: E10_2_4,
  pcf_id: 19228,
  verb: { generic: hole("not derived yet"), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: AccessGrant, type: "stored", place: "inside" },
    { record: ReportHazardRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WorkOrder, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21689, name: "Schedule and perform commissioning"
// APQC PCF 8.0, element 21689, definition: "Scheduling and performing commissioning activities to verify that constructed assets operate as intended, meet specified requirements, and are ready for handover, use, or operational acceptance."
export const e10_2_4_5: Element = {
  id: "10.2.4.5", level: 4, parent: E10_2_4,
  pcf_id: 21689,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("schedule", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: WorkOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConstructionPlan, place: "inside" },
    { record: WorkOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to verify", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};
