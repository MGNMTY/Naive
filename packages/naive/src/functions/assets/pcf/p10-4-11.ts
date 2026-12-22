// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E10, E10_4, E10_4_9, E10_4_11 } from "./handles.ts";
import { E13_7_3, E13_9_3 } from "../../capabilities/pcf/handles.ts";
import { E11_4_5 } from "../../risk-and-compliance/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { DispositionDueComputation } from "../../metamodel/owed-computations.ts";
import { HazardousWasteAndTransportRulesControl } from "../../metamodel/owed-controls.ts";
import { DispositionRouteDecision } from "../../metamodel/owed-decisions.ts";
import { AuditPackDocument } from "../../metamodel/owed-documents.ts";
import { DispositionDue } from "../../metamodel/owed-records.ts";
import { RegisterObligationRequest } from "../../metamodel/owed-requests.ts";
import { AssetsAgent, Founder } from "../../metamodel/owed-roles.ts";
import { HazardousMaterialArrived, HazardousMaterialDueToLeave, HazardousMaterialRuleChanged, SafetyDataSheetRevised } from "../../metamodel/owed-triggers.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { HazardousSubstance } from "../../../records/types/hazardous-substance.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { WasteManifest } from "../../../records/types/waste-manifest.record.ts";

// APQC PCF 8.0, element 21583, name: "Perform waste and hazardous goods management"
// APQC PCF 8.0, element 21583, definition: "Planning and performing waste and hazardous goods management. In compliance with all legal, regulatory, and social/environmental requirements, plan, document, and conduct hazardous material handling, disposal, and reporting."
export const e10_4_11: Element = {
  id: "10.4.11", level: 3, parent: E10_4,
  pcf_id: 21583,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.62), content: proposed("perform", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: HazardousSubstance, type: "stored", place: "inside" },
    { record: WasteManifest, type: "stored", place: "inside" },
    { record: DispositionDue, type: "computed", place: "inside", by: DispositionDueComputation },
    { record: AuditPackDocument, type: "compiled", place: "inside" },
    { record: DispositionRouteDecision, type: "stored", place: "inside" },
    { record: RegisterObligationRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: HazardousSubstance, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Risk, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: HazardousWasteAndTransportRulesControl, source: E10 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: HazardousMaterialArrived },
    { kind: "event", ref: SafetyDataSheetRevised },
    { kind: "event", ref: HazardousMaterialRuleChanged },
    { kind: "schedule", ref: HazardousMaterialDueToLeave },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E10_4_9,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E11_4_5,"kind":"input"},{"to":E13_9_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 12180, name: "Maintain material safety data sheets"
// APQC PCF 8.0, element 12180, definition: "Preparing material safety sheets. Capture material safety records to properly apply handling and disposal requirements."
export const e10_4_11_1: Element = {
  id: "10.4.11.1", level: 4, parent: E10_4_11,
  pcf_id: 12180,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.64), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: HazardousSubstance, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: HazardousSubstance, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 12181, name: "Maintain awareness of and communicate regulatory requirements"
// APQC PCF 8.0, element 12181, definition: "Understanding and communicating hazardous material regulatory requirements."
export const e10_4_11_2: Element = {
  id: "10.4.11.2", level: 4, parent: E10_4_11,
  pcf_id: 12181,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: RegisterObligationRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: HazardousSubstance, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: HazardousWasteAndTransportRulesControl, source: E10_4_11 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 12182, name: "Maintain hazardous material handling and disposal"
// APQC PCF 8.0, element 12182, definition: "Planning, overseeing, and tracking hazardous material handling and disposal."
export const e10_4_11_3: Element = {
  id: "10.4.11.3", level: 4, parent: E10_4_11,
  pcf_id: 12182,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: HazardousSubstance, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: HazardousSubstance, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: HazardousWasteAndTransportRulesControl, source: E10_4_11 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 12183, name: "Manage compliance audits"
// APQC PCF 8.0, element 12183, definition: "Planning, supporting, and documenting hazardous material audits."
export const e10_4_11_4: Element = {
  id: "10.4.11.4", level: 4, parent: E10_4_11,
  pcf_id: 12183,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("audit", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: AuditPackDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: HazardousSubstance, place: "inside" },
    { record: WasteManifest, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: HazardousWasteAndTransportRulesControl, source: E10_4_11 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 12184, name: "Recognize need to disposition hazardous materials/waste"
// APQC PCF 8.0, element 12184, definition: "Identifying and establishing approaches to dispose of hazardous materials/waste."
export const e10_4_11_5: Element = {
  id: "10.4.11.5", level: 4, parent: E10_4_11,
  pcf_id: 12184,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.36), content: proposed("recognize", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: DispositionDue, type: "computed", place: "inside", by: DispositionDueComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: HazardousSubstance, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 12185, name: "Determine disposition and associated processing"
// APQC PCF 8.0, element 12185, definition: "Evaluating hazardous materials and waste for appropriate disposition. Apply requirements and initiate disposition activities."
export const e10_4_11_6: Element = {
  id: "10.4.11.6", level: 4, parent: E10_4_11,
  pcf_id: 12185,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: DispositionRouteDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: DispositionDue, place: "inside" },
    { record: HazardousSubstance, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: HazardousWasteAndTransportRulesControl, source: E10_4_11 },
    { ref: DecisionRights, source: E10_4_11 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 12186, name: "Manage disposition, disposal, reprocessing activities"
// APQC PCF 8.0, element 12186, definition: "Performing disposition, disposal, and reprocessing activities."
export const e10_4_11_7: Element = {
  id: "10.4.11.7", level: 4, parent: E10_4_11,
  pcf_id: 12186,
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: WasteManifest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: DispositionRouteDecision, place: "inside" },
    { record: HazardousSubstance, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: HazardousWasteAndTransportRulesControl, source: E10_4_11 },
    { ref: DecisionRights, source: E10_4_11 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 12187, name: "Manage documentation and reporting"
// APQC PCF 8.0, element 12187, definition: "Documenting and reporting disposition, disposal, and reprocessing activities."
export const e10_4_11_8: Element = {
  id: "10.4.11.8", level: 4, parent: E10_4_11,
  pcf_id: 12187,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.68), content: proposed("documentate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: WasteManifest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: WasteManifest, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: HazardousWasteAndTransportRulesControl, source: E10_4_11 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
