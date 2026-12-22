// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E10, E10_3, E10_3_3 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { LicensedWorkOnlyByALicensedSupplierControl } from "../../metamodel/owed-controls.ts";
import { RepairSpendDecision } from "../../metamodel/owed-decisions.ts";
import { AssetsAgent } from "../../metamodel/owed-roles.ts";
import { AssetFaultReported, WorkOrderScheduled } from "../../metamodel/owed-triggers.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { MaintenancePlan } from "../../../records/types/maintenance-plan.record.ts";
import { WorkOrder } from "../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 19253, name: "Perform asset maintenance"
// APQC PCF 8.0, element 19253, definition: "Engaging in all aspects of asset maintenance. Ensure that all assets are functioning properly and to all specified codes and regulations where applicable. Maintenance includes all preventative, routine, and corrective activates."
export const e10_3_3: Element = {
  id: "10.3.3", level: 3, parent: E10_3,
  pcf_id: 19253,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("maintain", NAME_PARSE, null) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: WorkOrder, type: "stored", place: "inside" },
    { record: RepairSpendDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: WorkOrder, place: "inside" },
    { record: MaintenancePlan, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: LicensedWorkOnlyByALicensedSupplierControl, source: E10 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: WorkOrderScheduled },
    { kind: "event", ref: AssetFaultReported },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10947, name: "Perform preventative asset maintenance"
// APQC PCF 8.0, element 10947, definition: "Performing prophylactic maintenance in an effort to avoid corrective or unplanned repairs."
export const e10_3_3_1: Element = {
  id: "10.3.3.1", level: 4, parent: E10_3_3,
  pcf_id: 10947,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("maintain", NAME_PARSE, null) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: WorkOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WorkOrder, place: "inside" },
    { record: MaintenancePlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: LicensedWorkOnlyByALicensedSupplierControl, source: E10_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19254, name: "Perform routine asset maintenance"
// APQC PCF 8.0, element 19254, definition: "Carrying out required maintenance to continue upkeep of equipment or assets."
export const e10_3_3_2: Element = {
  id: "10.3.3.2", level: 4, parent: E10_3_3,
  pcf_id: 19254,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("maintain", NAME_PARSE, null) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: WorkOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WorkOrder, place: "inside" },
    { record: MaintenancePlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: LicensedWorkOnlyByALicensedSupplierControl, source: E10_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to continue upkeep of equipment or assets", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19255, name: "Perform corrective asset maintenance and repairs"
// APQC PCF 8.0, element 19255, definition: "Repairing or correcting faults that occur with an asset. This could be a break or other repairable damage."
export const e10_3_3_3: Element = {
  id: "10.3.3.3", level: 4, parent: E10_3_3,
  pcf_id: 19255,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("maintain", NAME_PARSE, null) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: WorkOrder, type: "stored", place: "inside" },
    { record: RepairSpendDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WorkOrder, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E10_3_3 },
    { ref: LicensedWorkOnlyByALicensedSupplierControl, source: E10_3_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19256, name: "Identify unplanned maintenance requirements"
// APQC PCF 8.0, element 19256, definition: "Realizing potential or current problems with assets that would require unplanned maintenance. Unplanned maintenance is a repair or change that needs to be made that is not preventative or routine."
export const e10_3_3_4: Element = {
  id: "10.3.3.4", level: 4, parent: E10_3_3,
  pcf_id: 19256,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.44), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: WorkOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WorkOrder, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "event", ref: AssetFaultReported }], CONTRACT_CHOICE),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19257, name: "Perform unplanned maintenance and repairs"
// APQC PCF 8.0, element 19257, definition: "Performing repairs that occur outside of normal routine or preventative maintenance."
export const e10_3_3_5: Element = {
  id: "10.3.3.5", level: 4, parent: E10_3_3,
  pcf_id: 19257,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.7, ["stable"]), content: proposed("maintain", NAME_PARSE, null) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: WorkOrder, type: "stored", place: "inside" },
    { record: RepairSpendDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WorkOrder, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E10_3_3 },
    { ref: LicensedWorkOnlyByALicensedSupplierControl, source: E10_3_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
