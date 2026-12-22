// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E4, E4_1, E4_1_8, E4_3_1, E4_3_2, E4_3_3 } from "./handles.ts";
import { E10_2_4 } from "../../assets/pcf/handles.ts";
import { E13_1_4, E13_6_5 } from "../../capabilities/pcf/handles.ts";
import { E8_5_5, E8_6_5, E8_7_3, E8_7_6 } from "../../it/pcf/handles.ts";
import { E5_3_2, E5_3_3, E5_3_4, E5_4_2, E5_4_3 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { FunctionSwitchControl } from "../../metamodel/owed-controls.ts";
import { QualitySpecificationDocument } from "../../metamodel/owed-documents.ts";
import { NonconformanceTrend, QualityStandard } from "../../metamodel/owed-records.ts";
import { SendSpecificationRequest } from "../../metamodel/owed-requests.ts";
import { SupplyChainAgent } from "../../metamodel/owed-roles.ts";
import { BillOfMaterialsApproved, NonconformanceTrendCrossedLine, ProductApproved, QualitySupportCasesCrossedLine } from "../../metamodel/owed-triggers.ts";
import { BillOfMaterials } from "../../../records/types/bill-of-materials.record.ts";
import { InventoryItem } from "../../../records/types/inventory-item.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 10368, name: "Develop quality standards and procedures"
// APQC PCF 8.0, element 10368, definition: "Developing standards and procedures for maintaining the quality of products/services. Establish desired quality targets. Create standardized procedures for the quality. Ensure quality specifications are effectively communicated."
export const e4_1_8: Element = {
  id: "4.1.8", level: 3, parent: E4_1,
  pcf_id: 10368,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: QualityStandard, type: "stored", place: "inside" },
    { record: QualitySpecificationDocument, type: "compiled", place: "inside" },
    { record: SendSpecificationRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
    { record: InventoryItem, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: NonconformanceTrend, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: Obligation, source: E4 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ProductApproved },
    { kind: "event", ref: BillOfMaterialsApproved },
    { kind: "event", ref: NonconformanceTrendCrossedLine },
    { kind: "event", ref: QualitySupportCasesCrossedLine },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E4_3_2,"kind":"control"},{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E5_4_3,"kind":"control"},{"to":E4_3_1,"kind":"control"},{"to":E4_3_3,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E5_3_4,"kind":"control"},{"to":E8_5_5,"kind":"control"},{"to":E8_6_5,"kind":"control"},{"to":E8_7_3,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E10_2_4,"kind":"control"},{"to":E13_1_4,"kind":"control"},{"to":E13_6_5,"kind":"control"}], PAIRWISE_ARROWS, 0.99),
};

// APQC PCF 8.0, element 10371, name: "Establish quality targets"
// APQC PCF 8.0, element 10371, definition: "Defining specific qualitative and quantitative target figures."
export const e4_1_8_1: Element = {
  id: "4.1.8.1", level: 4, parent: E4_1_8,
  pcf_id: 10371,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: QualityStandard, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: NonconformanceTrend, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Obligation, source: E4_1_8 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10372, name: "Develop standard testing procedures"
// APQC PCF 8.0, element 10372, definition: "Creating standard procedures for testing the quality of products/services. Describe the steps of key processes to help ensure consistent and quality output. Define the routine instructions for performing the quality testing activity."
export const e4_1_8_2: Element = {
  id: "4.1.8.2", level: 4, parent: E4_1_8,
  pcf_id: 10372,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: QualityStandard, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityStandard, place: "inside" },
    { record: InventoryItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Obligation, source: E4_1_8 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10373, name: "Communicate quality specifications"
// APQC PCF 8.0, element 10373, definition: "Communicating the desired quality specifications to the manufacturing units, as well as the distribution centers, to avoid any misunderstanding or misinterpretation."
export const e4_1_8_3: Element = {
  id: "4.1.8.3", level: 4, parent: E4_1_8,
  pcf_id: 10373,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("communicate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: QualitySpecificationDocument, type: "compiled", place: "inside" },
    { record: SendSpecificationRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["compiled","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityStandard, place: "inside" },
    { record: InventoryItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
