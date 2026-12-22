// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E2, E2_1, E2_1_4 } from "./handles.ts";
import { E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { E3_2_3, E3_3_9 } from "../../marketing-and-sales/pcf/handles.ts";
import { E1_4_2 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { TraceabilityComputation } from "../../metamodel/owed-computations.ts";
import { DisclosureLevelsControl, TermEngineControl } from "../../metamodel/owed-controls.ts";
import { DataAccessDecision } from "../../metamodel/owed-decisions.ts";
import { Traceability } from "../../metamodel/owed-records.ts";
import { ProcessRequest } from "../../metamodel/owed-requests.ts";
import { Founder, ProductsAgent } from "../../metamodel/owed-roles.ts";
import { CapabilityMovedToBuilding, CapabilityMovedToLive, DataAccessRequested, ReleaseChanged, SupplierChanged } from "../../metamodel/owed-triggers.ts";
import { BillOfMaterials } from "../../../records/types/bill-of-materials.record.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { ProductCapability } from "../../../records/types/product-capability.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { SoftwareRelease } from "../../../records/types/software-release.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 11740, name: "Manage product and service master data"
// APQC PCF 8.0, element 11740, definition: "Controlling/authorizing to enable services' and products' data and other critical data of these functions through a well secured storage and accessibility processes backed by siloed applications/IT systems."
export const e2_1_4: Element = {
  id: "2.1.4", level: 3, parent: E2_1,
  pcf_id: 11740,
  verb: { generic: hole("not derived yet"), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Product, type: "stored", place: "inside" },
    { record: BillOfMaterials, type: "stored", place: "inside" },
    { record: Traceability, type: "computed", place: "inside", by: TraceabilityComputation },
    { record: DataAccessDecision, type: "stored", place: "inside" },
    { record: ProcessRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Process, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: TermEngineControl, source: BUSINESS },
    { ref: DisclosureLevelsControl, source: E2 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: CapabilityMovedToBuilding },
    { kind: "event", ref: CapabilityMovedToLive },
    { kind: "event", ref: SupplierChanged },
    { kind: "event", ref: ReleaseChanged },
    { kind: "request", ref: DataAccessRequested },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E13_8_6,"kind":"input"},{"to":E1_4_2,"kind":"input"},{"to":E3_3_9,"kind":"input"},{"to":E3_2_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 11741, name: "Manage materials master lists"
// APQC PCF 8.0, element 11741, definition: "Controlling the details of materials' storage and utilization, supplier details linked to materials, in a defined sequential manner and ensuring regular updates with permissible accessibility."
export const e2_1_4_1: Element = {
  id: "2.1.4.1", level: 4, parent: E2_1_4,
  pcf_id: 11741,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: BillOfMaterials, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: BillOfMaterials, place: "inside" },
    { record: Product, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11742, name: "Manage bills of material"
// APQC PCF 8.0, element 11742, definition: "Managing the purchase details/bills through regular and error free updates to applications. Create manual entries wherever necessary and ensure timely review of the laid processes and systems."
export const e2_1_4_2: Element = {
  id: "2.1.4.2", level: 4, parent: E2_1_4,
  pcf_id: 11742,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: BillOfMaterials, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: BillOfMaterials, place: "inside" },
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11743, name: "Manage routings"
// APQC PCF 8.0, element 11743, definition: "Controlling and executing the flow of operations from raw form to finished product in a defined format using industry applications/routing sheets for the specific product/service layout."
export const e2_1_4_3: Element = {
  id: "2.1.4.3", level: 4, parent: E2_1_4,
  pcf_id: 11743,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("rout", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ProcessRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
    { record: Process, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11744, name: "Manage specifications"
// APQC PCF 8.0, element 11744, definition: "Direct, supervise, and control the product/service details necessary to execute the process. Adhere to details and descriptions for product/service through identified or guided parameters towards final outcome in the market with due critical analysis formed on organizational objectives."
export const e2_1_4_4: Element = {
  id: "2.1.4.4", level: 4, parent: E2_1_4,
  pcf_id: 11744,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("specificate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Product, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to execute the process", DEFINITION_CUE, 0.91, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11745, name: "Manage drawings"
// APQC PCF 8.0, element 11745, definition: "Administering the specifications of the product/service and ensure accessibility for product alteration/new product development."
export const e2_1_4_5: Element = {
  id: "2.1.4.5", level: 4, parent: E2_1_4,
  pcf_id: 11745,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("draw", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Product, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11746, name: "Manage product/material classification"
// APQC PCF 8.0, element 11746, definition: "Controlling the details of the product and the input materials. Manage classification throughout the production process, and for future accessibility to new product development or product enrichment."
export const e2_1_4_6: Element = {
  id: "2.1.4.6", level: 4, parent: E2_1_4,
  pcf_id: 11746,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.55), content: proposed("classificate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Product, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: TermEngineControl, source: E2_1_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11747, name: "Develop and maintain quality/inspection documents"
// APQC PCF 8.0, element 11747, definition: "Determining procedures required to assess the sustainability of defined criterion for product/service delivery to customers. Retain results for further review as a procedural practice."
export const e2_1_4_7: Element = {
  id: "2.1.4.7", level: 4, parent: E2_1_4,
  pcf_id: 11747,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Product, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to assess the sustainability of defined criterion for product / service delivery to customers", DEFINITION_CUE, 0.93),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11748, name: "Maintain process specification data"
// APQC PCF 8.0, element 11748, definition: "Directing and handling data with respect to the procedures followed across different functions and mission critical applications."
export const e2_1_4_8: Element = {
  id: "2.1.4.8", level: 4, parent: E2_1_4,
  pcf_id: 11748,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ProcessRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: Process, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11749, name: "Manage traceability data"
// APQC PCF 8.0, element 11749, definition: "Identifying and handling data accessed by the permitted touch points. Ensure that no data is accessible to any unnecessary recipient. Data flow should be controlled through secured access and free from unauthorized access."
export const e2_1_4_9: Element = {
  id: "2.1.4.9", level: 4, parent: E2_1_4,
  pcf_id: 11749,
  verb: { generic: hole("not derived yet"), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Traceability, type: "computed", place: "inside", by: TraceabilityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: BillOfMaterials, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DisclosureLevelsControl, source: E2_1_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11750, name: "Review and approve data access requests"
// APQC PCF 8.0, element 11750, definition: "Determining the requests pertaining to data accessibility. Review the requester details based on internal data security policies and permit data access only if internal policies and data access parameters are met."
export const e2_1_4_10: Element = {
  id: "2.1.4.10", level: 4, parent: E2_1_4,
  pcf_id: 11750,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: DataAccessDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DisclosureLevelsControl, source: E2_1_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "request", ref: DataAccessRequested }], CONTRACT_CHOICE),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
