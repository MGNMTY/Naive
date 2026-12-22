// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E10, E10_2, E10_2_2, E10_2_4 } from "./handles.ts";
import { E4_3_2 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { BuildingCodesControl } from "../../metamodel/owed-controls.ts";
import { ApproveBuildDecision } from "../../metamodel/owed-decisions.ts";
import { CapitalPlan, ConstructionPlan, PropertyStrategy } from "../../metamodel/owed-records.ts";
import { AssetsAgent, Founder } from "../../metamodel/owed-roles.ts";
import { CapitalPlanLineNeedsBuild, ConstructionPlanningRequested } from "../../metamodel/owed-triggers.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Lease } from "../../../records/types/lease.record.ts";
import { Permit } from "../../../records/types/permit.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 20139, name: "Design and plan asset construction"
// APQC PCF 8.0, element 20139, definition: "Outlining the steps and strategies needed to construct assets. Verify that all regulations are adhered to and that all permissions have been granted. Organize and plan for resources to complete construction."
export const e10_2_2: Element = {
  id: "10.2.2", level: 3, parent: E10_2,
  pcf_id: 20139,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.51), content: proposed("design", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: ConstructionPlan, type: "stored", place: "inside" },
    { record: Permit, type: "stored", place: "inside" },
    { record: ApproveBuildDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: CapitalPlan, place: "inside" },
    { record: PropertyStrategy, place: "inside" },
    { record: Lease, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Product, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: BuildingCodesControl, source: E10 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: CapitalPlanLineNeedsBuild },
    { kind: "request", ref: ConstructionPlanningRequested },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to construct assets", DEFINITION_CUE, 0.76, ["grounded"]),
  arrows: proposed([{"to":E4_3_2,"kind":"control"},{"to":E10_2_4,"kind":"control"}], PAIRWISE_ARROWS, 0.97),
};

// APQC PCF 8.0, element 19220, name: "Develop construction strategy"
// APQC PCF 8.0, element 19220, definition: "Developing a strategy to perform asset construction. Assure that timelines, regulations, and resources are on task and on budget."
export const e10_2_2_1: Element = {
  id: "10.2.2.1", level: 4, parent: E10_2_2,
  pcf_id: 19220,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ConstructionPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CapitalPlan, place: "inside" },
    { record: Lease, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11276, name: "Perform construction performance management"
// APQC PCF 8.0, element 11276, definition: "Managing the construction process to ensure that activates are on task, on budget, and are being performed with safety and quality in mind."
export const e10_2_2_2: Element = {
  id: "10.2.2.2", level: 4, parent: E10_2_2,
  pcf_id: 11276,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ConstructionPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ConstructionPlan, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure that activates are on task", DEFINITION_CUE, 0.94, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19221, name: "Obtain construction permissions"
// APQC PCF 8.0, element 19221, definition: "Gathering the required permits for construction from the proper jurisdiction. This may include inspections during and after construction to verify that the new asset meets all national, regional, and local codes."
export const e10_2_2_3: Element = {
  id: "10.2.2.3", level: 4, parent: E10_2_2,
  pcf_id: 19221,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.51), content: proposed("obtain", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Permit, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConstructionPlan, place: "inside" },
    { record: Lease, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: BuildingCodesControl, source: E10_2_2 },
    { ref: DecisionRights, source: E10_2_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19222, name: "Design assets"
// APQC PCF 8.0, element 19222, definition: "Designing assets to meet organizational needs as well as ensuring that the asset adheres to all national, regional, and local construction codes."
export const e10_2_2_4: Element = {
  id: "10.2.2.4", level: 4, parent: E10_2_2,
  pcf_id: 19222,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("design", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ConstructionPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CapitalPlan, place: "inside" },
    { record: PropertyStrategy, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: BuildingCodesControl, source: E10_2_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("meet organizational needs as well", DEFINITION_CUE, 0.71, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19223, name: "Plan construction resources"
// APQC PCF 8.0, element 19223, definition: "Determining what resources will need to be acquired in order to carry out construction. Plan when, where, and how resources will be used. Determine the length of time resources will be utilized."
export const e10_2_2_5: Element = {
  id: "10.2.2.5", level: 4, parent: E10_2_2,
  pcf_id: 19223,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("plan", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ConstructionPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConstructionPlan, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
