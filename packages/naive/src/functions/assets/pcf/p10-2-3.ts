// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E10, E10_2, E10_2_3 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { ConstructionPlan } from "../../metamodel/owed-records.ts";
import { ObtainResourcesRequest, RetireReplacedAssetRequest } from "../../metamodel/owed-requests.ts";
import { AssetsAgent } from "../../metamodel/owed-roles.ts";
import { BuildApprovedAndPermitsIssued } from "../../metamodel/owed-triggers.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Permit } from "../../../records/types/permit.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { WorkOrder } from "../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 19229, name: "Schedule and perform construction work"
// APQC PCF 8.0, element 19229, definition: "Arranging a timetable for which to perform construction work. Schedule resources to contract assets for new or replacement assets. Reschedule or redesign assets if needed."
export const e10_2_3: Element = {
  id: "10.2.3", level: 3, parent: E10_2,
  pcf_id: 19229,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("schedule", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: WorkOrder, type: "stored", place: "inside" },
    { record: ConstructionPlan, type: "stored", place: "inside" },
    { record: ObtainResourcesRequest, type: "stored", place: "inside" },
    { record: RetireReplacedAssetRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ConstructionPlan, place: "inside" },
    { record: Permit, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: Permit, source: E10 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: BuildApprovedAndPermitsIssued }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19230, name: "Schedule construction work"
// APQC PCF 8.0, element 19230, definition: "Defining a timetable for which to execute the construction of the asset."
export const e10_2_3_1: Element = {
  id: "10.2.3.1", level: 4, parent: E10_2_3,
  pcf_id: 19230,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("schedule", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ConstructionPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConstructionPlan, place: "inside" },
    { record: Permit, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Permit, source: E10_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19231, name: "Obtain resources"
// APQC PCF 8.0, element 19231, definition: "Gathering resources needed to complete all construction work. Verify that all resources have the proper training and skills to perform the work."
export const e10_2_3_2: Element = {
  id: "10.2.3.2", level: 4, parent: E10_2_3,
  pcf_id: 19231,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("obtain", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ObtainResourcesRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConstructionPlan, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E10_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19232, name: "Construct new assets"
// APQC PCF 8.0, element 19232, definition: "Building new assets necessary for the organization. Be aware of any construction codes and permits that need to be addressed."
export const e10_2_3_3: Element = {
  id: "10.2.3.3", level: 4, parent: E10_2_3,
  pcf_id: 19232,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("construct", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: WorkOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConstructionPlan, place: "inside" },
    { record: Permit, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Permit, source: E10_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19233, name: "Augment existing assets"
// APQC PCF 8.0, element 19233, definition: "Modifying existing assets to align with the changing needs of the organization. Be aware of any construction codes and permits that need to be addressed."
export const e10_2_3_4: Element = {
  id: "10.2.3.4", level: 4, parent: E10_2_3,
  pcf_id: 19233,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("augment", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: WorkOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConstructionPlan, place: "inside" },
    { record: Permit, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Permit, source: E10_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to align with the changing needs of the organization", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19234, name: "Renew/Replace assets"
// APQC PCF 8.0, element 19234, definition: "Determining the need to replace existing assets. Be aware of any construction codes and permits that need to be addressed."
export const e10_2_3_5: Element = {
  id: "10.2.3.5", level: 4, parent: E10_2_3,
  pcf_id: 19234,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("renew", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: WorkOrder, type: "stored", place: "inside" },
    { record: RetireReplacedAssetRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConstructionPlan, place: "inside" },
    { record: Permit, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: Permit, source: E10_2_3 },
    { ref: DecisionRights, source: E10_2_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
