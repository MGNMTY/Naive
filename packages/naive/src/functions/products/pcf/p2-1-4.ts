// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E2, E2_1, E2_1_4, E2_1_4_3, E2_1_4_8, E2_1_4_9 } from "./handles.ts";
import { E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { E3_2_3, E3_3_9 } from "../../marketing-and-sales/pcf/handles.ts";
import { E1_4_2 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ClassificationTemplate, ControlTemplate, InformationTemplate, ProcessTemplate, RequestTemplate } from "../../metamodel/head-nouns.ts";
import { BillOfMaterials } from "../../../records/types/bill-of-materials.record.ts";
import { Bug } from "../../../records/types/bug.record.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { CustomsDeclaration } from "../../../records/types/customs-declaration.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Inspection } from "../../../records/types/inspection.record.ts";
import { Ontology } from "../../../records/types/ontology.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { ProductCapability } from "../../../records/types/product-capability.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { ProductionOrder } from "../../../records/types/production-order.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { Recall } from "../../../records/types/recall.record.ts";
import { Request } from "../../../records/types/request.record.ts";
import { Requirement } from "../../../records/types/requirement.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { SoftwareRelease } from "../../../records/types/software-release.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const TraceabilityComputation = owed("traceability", "computation", "a computation with no module yet");
const DisclosureLevelsControl = owed("disclosure-levels", "control", "a rule the function views name, with no module yet", "disclosure levels");
const TermEngineControl = owed("term-engine", "control", "a rule the function views name, with no module yet", "term engine (EE-095) for classification terms");
const AccessAndRetentionDecision = owed("access-and-retention", "decision", "a decision kind with no module yet", "access and retention");
const DataAccessDecision = owed("data-access", "decision", "a decision kind with no module yet", "data access");
const ServiceRun = owed("service-run", "record-type", "the function views name it; its schema is not built");
const Traceability = owed("traceability", "record-type", "a derived record type with no module yet");
const WorkItem = owed("work-item", "record-type", "the function views name it; its schema is not built");
const ProcessRequest = owed("process", "request", "a request kind with no module yet", "process");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ProductsAgent = owed("products-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CapabilityMovedToBuilding = owed("capability-moved-to-building", "trigger", "an event with no module yet", "a capability moves to building");
const CapabilityMovedToLive = owed("capability-moved-to-live", "trigger", "an event with no module yet", "a capability moves to live");
const DataAccessRequested = owed("data-access-requested", "trigger", "a request with no module yet", "someone asks for access to product data");
const ReleaseChanged = owed("release-changed", "trigger", "an event with no module yet", "a software release changes");
const SupplierChanged = owed("supplier-changed", "trigger", "an event with no module yet", "a supplier changes");

// APQC PCF 8.0, element 11740, name: "Manage product and service master data"
// APQC PCF 8.0, element 11740, definition: "Controlling/authorizing to enable services' and products' data and other critical data of these functions through a well secured storage and accessibility processes backed by siloed applications/IT systems."
// Ours, printed from the slots below, name: "Keep the information about every product, its parts and its papers"
// Ours, printed from the slots below, definition: "Keep the information about every product, its parts and its papers, so that anyone who may see it can rely on what is on record about every product, its parts and its papers. What it says is stated by the product record and the bill of materials record. Where it comes from is stated by the product capability record, the supplier record and the software release record. What it is used for is stated by the purchase order record and the process record. That it is right is shown by traceability, which activity 2.1.4.9 computes. Who may see and change it is stated by the data access decision. How long it is kept is stated by the access and retention decision. It starts when a capability moves to building, a capability moves to live, a supplier changes, a software release changes or someone asks for access to product data. It reads the product, bill of materials, product capability, supplier, purchase order, fixed asset, software release, configuration item and process records. It is held to the term engine (EE-095) for classification terms and disclosure levels records. The products agent performs it. It writes the product and bill of materials records. It records the data access decision. It raises a process request. It computes traceability."
export const e2_1_4: Element = {
  id: "2.1.4", level: 3, parent: E2_1,
  pcf_id: 11740,
  verb: { generic: proposed("preserve", TEMPLATE_DRAFT), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Product, words: "every product, its parts and its papers" }, {
    holds: proposed([{ record: Product }, { record: BillOfMaterials }], TEMPLATE_DRAFT),
    source: proposed([{ record: ProductCapability }, { record: Supplier }, { record: SoftwareRelease }], TEMPLATE_DRAFT),
    used_for: proposed([{ record: PurchaseOrder }, { record: Process }], TEMPLATE_DRAFT),
    correct: proposed({ computed: TraceabilityComputation, from: E2_1_4_9 }, TEMPLATE_DRAFT),
    access: proposed({ decision: DataAccessDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_8_6,"kind":"input"},{"to":E1_4_2,"kind":"input"},{"to":E3_3_9,"kind":"input"},{"to":E3_2_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 11741, name: "Manage materials master lists"
// APQC PCF 8.0, element 11741, definition: "Controlling the details of materials' storage and utilization, supplier details linked to materials, in a defined sequential manner and ensuring regular updates with permissible accessibility."
// Ours, printed from the slots below, name: "Keep the information about the materials the business uses, and who supplies them"
// Ours, printed from the slots below, definition: "Keep the information about the materials the business uses, and who supplies them, so that anyone who may see it can rely on what is on record about the materials the business uses, and who supplies them. What it says is stated by the bill of materials record and the supplier record. Where it comes from is stated by the supplier record and the purchase order record. What it is used for is stated by the purchase order record. That it is right is shown by the purchase order record. Who may see and change it is stated by the data access decision. How long it is kept is stated by the access and retention decision. It starts when a capability moves to building, a capability moves to live, a supplier changes, a software release changes or someone asks for access to product data. It reads the bill of materials, product, supplier and purchase order records. It is held to the term engine (EE-095) for classification terms and disclosure levels records. The products agent performs it. It writes the bill of materials record."
export const e2_1_4_1: Element = {
  id: "2.1.4.1", level: 4, parent: E2_1_4,
  pcf_id: 11741,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: BillOfMaterials, words: "the materials the business uses, and who supplies them" }, {
    holds: proposed([{ record: BillOfMaterials }, { record: Supplier }], TEMPLATE_DRAFT),
    source: proposed([{ record: Supplier }, { record: PurchaseOrder }], TEMPLATE_DRAFT),
    used_for: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    correct: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    access: proposed({ decision: DataAccessDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BillOfMaterials, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: BillOfMaterials, place: "inside" },
    { record: Product, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11742, name: "Manage bills of material"
// APQC PCF 8.0, element 11742, definition: "Managing the purchase details/bills through regular and error free updates to applications. Create manual entries wherever necessary and ensure timely review of the laid processes and systems."
// Ours, printed from the slots below, name: "Keep the information about what goes into one unit of a product, and how much of it"
// Ours, printed from the slots below, definition: "Keep the information about what goes into one unit of a product, and how much of it, so that anyone who may see it can rely on what is on record about what goes into one unit of a product, and how much of it. What it says is stated by the bill of materials record. Where it comes from is stated by the product capability record and the configuration item record. What it is used for is stated by the purchase order record and the production order record. That it is right is shown by the bill of materials record. Who may see and change it is stated by the data access decision. How long it is kept is stated by nothing, because an old bill is replaced and never deleted, and no record sets an end. It starts when a capability moves to building, a capability moves to live, a supplier changes, a software release changes or someone asks for access to product data. It reads the bill of materials, product, product capability, purchase order and configuration item records. It is held to the term engine (EE-095) for classification terms and disclosure levels records. The products agent performs it. It writes the bill of materials record."
export const e2_1_4_2: Element = {
  id: "2.1.4.2", level: 4, parent: E2_1_4,
  pcf_id: 11742,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: BillOfMaterials, words: "what goes into one unit of a product, and how much of it" }, {
    holds: proposed({ record: BillOfMaterials }, TEMPLATE_DRAFT),
    source: proposed([{ record: ProductCapability }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    used_for: proposed([{ record: PurchaseOrder }, { record: ProductionOrder }], TEMPLATE_DRAFT),
    correct: proposed({ record: BillOfMaterials }, TEMPLATE_DRAFT),
    access: proposed({ decision: DataAccessDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "an old bill is replaced and never deleted, and no record sets an end" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BillOfMaterials, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: BillOfMaterials, place: "inside" },
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11743, name: "Manage routings"
// APQC PCF 8.0, element 11743, definition: "Controlling and executing the flow of operations from raw form to finished product in a defined format using industry applications/routing sheets for the specific product/service layout."
// Ours, printed from the slots below, name: "Manage the process for turning materials into a finished product"
// Ours, printed from the slots below, definition: "Manage the process for turning materials into a finished product, so that turning materials into a finished product comes out the same way each time, whoever does the work. What starts it is stated by the process record. What it takes in is stated by the bill of materials record and the fixed asset record. The steps are stated by the process record and a process request that activity 2.1.4.3 raises. The rules it is held to are stated by the process record. What comes out is stated by the product record. Whether it goes right is seen from the process record. Who answers for it is stated by the process record. It starts when the bill of materials record is written. It reads the product, bill of materials, process and fixed asset records. It is held to the term engine (EE-095) for classification terms and disclosure levels records. The products agent performs it. It raises a process request."
export const e2_1_4_3: Element = {
  id: "2.1.4.3", level: 4, parent: E2_1_4,
  pcf_id: 11743,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Process, words: "turning materials into a finished product" }, {
    start: proposed({ record: Process }, TEMPLATE_DRAFT),
    uses: proposed([{ record: BillOfMaterials }, { record: FixedAsset }], TEMPLATE_DRAFT),
    steps: proposed([{ record: Process }, { request: ProcessRequest, raised_by: E2_1_4_3 }], TEMPLATE_DRAFT),
    rules: proposed({ record: Process }, TEMPLATE_DRAFT),
    result: proposed({ record: Product }, TEMPLATE_DRAFT),
    watched: proposed({ record: Process }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcessRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
    { record: Process, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11744, name: "Manage specifications"
// APQC PCF 8.0, element 11744, definition: "Direct, supervise, and control the product/service details necessary to execute the process. Adhere to details and descriptions for product/service through identified or guided parameters towards final outcome in the market with due critical analysis formed on organizational objectives."
// Ours, printed from the slots below, name: "Keep the information about what a product is and does, in exact terms"
// Ours, printed from the slots below, definition: "Keep the information about what a product is and does, in exact terms, so that anyone who may see it can rely on what is on record about what a product is and does, in exact terms. What it says is stated by the product record. Where it comes from is stated by the product capability record. What it is used for is stated by the work item record. That it is right is shown by the requirement record. Who may see and change it is stated by the data access decision. How long it is kept is stated by the access and retention decision. It starts when a capability moves to building, a capability moves to live, a supplier changes, a software release changes or someone asks for access to product data. It reads the product and product capability records. It is held to the term engine (EE-095) for classification terms and disclosure levels records. The products agent performs it. It writes the product record."
export const e2_1_4_4: Element = {
  id: "2.1.4.4", level: 4, parent: E2_1_4,
  pcf_id: 11744,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Product, words: "what a product is and does, in exact terms" }, {
    holds: proposed({ record: Product }, TEMPLATE_DRAFT),
    source: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    used_for: proposed({ record: WorkItem }, TEMPLATE_DRAFT),
    correct: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    access: proposed({ decision: DataAccessDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Product, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to execute the process", DEFINITION_CUE, 0.91, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11745, name: "Manage drawings"
// APQC PCF 8.0, element 11745, definition: "Administering the specifications of the product/service and ensure accessibility for product alteration/new product development."
// Ours, printed from the slots below, name: "Keep the information about a product's shape and layout, as drawn"
// Ours, printed from the slots below, definition: "Keep the information about a product's shape and layout, as drawn, so that anyone who may see it can rely on what is on record about a product's shape and layout, as drawn. What it says is stated by the product record. Where it comes from is stated by the product capability record. What it is used for is stated by the work item record. That it is right is shown by nothing, because no record says how a drawing is checked against the product. Who may see and change it is stated by the data access decision. How long it is kept is stated by the access and retention decision. It starts when a capability moves to building, a capability moves to live, a supplier changes, a software release changes or someone asks for access to product data. It reads the product and product capability records. It is held to the term engine (EE-095) for classification terms and disclosure levels records. The products agent performs it. It writes the product record."
export const e2_1_4_5: Element = {
  id: "2.1.4.5", level: 4, parent: E2_1_4,
  pcf_id: 11745,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Product, words: "a product's shape and layout, as drawn" }, {
    holds: proposed({ record: Product }, TEMPLATE_DRAFT),
    source: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    used_for: proposed({ record: WorkItem }, TEMPLATE_DRAFT),
    correct: proposed({ none: "no record says how a drawing is checked against the product" }, TEMPLATE_DRAFT),
    access: proposed({ decision: DataAccessDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Product, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11746, name: "Manage product/material classification"
// APQC PCF 8.0, element 11746, definition: "Controlling the details of the product and the input materials. Manage classification throughout the production process, and for future accessibility to new product development or product enrichment."
// Ours, printed from the slots below, name: "Manage the classification of products and materials"
// Ours, printed from the slots below, definition: "Manage the classification of products and materials, so that two people put the same products and materials in the same group. The groups are stated by the product record. Which group is part of which is stated by the ontology record. What puts a thing in a group is stated by the ontology record. Who relies on it is stated by the customs declaration record. It is changed only by the decision rights record. It starts when the bill of materials record is written. It reads the product and bill of materials records. It is held to the term engine (EE-095) for classification terms record. The products agent performs it. It writes the product record."
export const e2_1_4_6: Element = {
  id: "2.1.4.6", level: 4, parent: E2_1_4,
  pcf_id: 11746,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.55), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ClassificationTemplate, { of: Product, words: "products and materials" }, {
    groups: proposed({ record: Product }, TEMPLATE_DRAFT),
    order: proposed({ record: Ontology }, TEMPLATE_DRAFT),
    test: proposed({ record: Ontology }, TEMPLATE_DRAFT),
    used_by: proposed({ record: CustomsDeclaration }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Product, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: TermEngineControl, source: E2_1_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11747, name: "Develop and maintain quality/inspection documents"
// APQC PCF 8.0, element 11747, definition: "Determining procedures required to assess the sustainability of defined criterion for product/service delivery to customers. Retain results for further review as a procedural practice."
// Ours, printed from the slots below, name: "Write the controls on the quality of a product before it reaches customers"
// Ours, printed from the slots below, definition: "Write the controls on the quality of a product before it reaches customers, so that a mistake or a fraud in the quality of a product before it reaches customers is stopped, or seen soon after. The risk it holds down is stated by the risk record and the bug record. What it checks or limits is stated by the product record. It is performed by the inspection record. When it runs is stated by the inspection record. That it ran is shown by the inspection record. What follows when it fails is stated by the inspection record. It starts when a capability moves to building, a capability moves to live, a supplier changes, a software release changes or someone asks for access to product data. It reads the product and product capability records. It is held to the term engine (EE-095) for classification terms and disclosure levels records. The products agent performs it. It writes the product record."
export const e2_1_4_7: Element = {
  id: "2.1.4.7", level: 4, parent: E2_1_4,
  pcf_id: 11747,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: Product, words: "the quality of a product before it reaches customers" }, {
    risk: proposed([{ record: Risk }, { record: Bug }], TEMPLATE_DRAFT),
    check: proposed({ record: Product }, TEMPLATE_DRAFT),
    by: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    when: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    failed: proposed({ record: Inspection }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Product, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to assess the sustainability of defined criterion for product / service delivery to customers", DEFINITION_CUE, 0.93),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11748, name: "Maintain process specification data"
// APQC PCF 8.0, element 11748, definition: "Directing and handling data with respect to the procedures followed across different functions and mission critical applications."
// Ours, printed from the slots below, name: "Keep the information about how each way of working must be run"
// Ours, printed from the slots below, definition: "Keep the information about how each way of working must be run, so that anyone who may see it can rely on what is on record about how each way of working must be run. What it says is stated by the process record. Where it comes from is stated by the product record and a process request that activity 2.1.4.8 raises. What it is used for is stated by the production order record and the service run record. That it is right is shown by the process record. Who may see and change it is stated by the data access decision. How long it is kept is stated by the access and retention decision. It starts when the product record is written. It reads the product and process records. It is held to the term engine (EE-095) for classification terms and disclosure levels records. The products agent performs it. It raises a process request."
export const e2_1_4_8: Element = {
  id: "2.1.4.8", level: 4, parent: E2_1_4,
  pcf_id: 11748,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Process, words: "how each way of working must be run" }, {
    holds: proposed({ record: Process }, TEMPLATE_DRAFT),
    source: proposed([{ record: Product }, { request: ProcessRequest, raised_by: E2_1_4_8 }], TEMPLATE_DRAFT),
    used_for: proposed([{ record: ProductionOrder }, { record: ServiceRun }], TEMPLATE_DRAFT),
    correct: proposed({ record: Process }, TEMPLATE_DRAFT),
    access: proposed({ decision: DataAccessDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcessRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: Process, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11749, name: "Manage traceability data"
// APQC PCF 8.0, element 11749, definition: "Identifying and handling data accessed by the permitted touch points. Ensure that no data is accessible to any unnecessary recipient. Data flow should be controlled through secured access and free from unauthorized access."
// Ours, printed from the slots below, name: "Keep the information about where each part of a product came from, and where it went"
// Ours, printed from the slots below, definition: "Keep the information about where each part of a product came from, and where it went, so that anyone who may see it can rely on what is on record about where each part of a product came from, and where it went. What it says is stated by traceability, which activity 2.1.4.9 computes. Where it comes from is stated by the bill of materials record, the software release record and the configuration item record. What it is used for is stated by the recall record. That it is right is shown by the bill of materials record and the configuration item record. Who may see and change it is stated by the data access decision. How long it is kept is stated by the access and retention decision. It starts when the bill of materials record is written. It reads the bill of materials, software release and configuration item records. It is held to the disclosure levels record. The products agent performs it. It computes traceability."
export const e2_1_4_9: Element = {
  id: "2.1.4.9", level: 4, parent: E2_1_4,
  pcf_id: 11749,
  verb: { generic: proposed("preserve", TEMPLATE_DRAFT), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: BillOfMaterials, words: "where each part of a product came from, and where it went" }, {
    holds: proposed({ computed: TraceabilityComputation, from: E2_1_4_9 }, TEMPLATE_DRAFT),
    source: proposed([{ record: BillOfMaterials }, { record: SoftwareRelease }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    used_for: proposed({ record: Recall }, TEMPLATE_DRAFT),
    correct: proposed([{ record: BillOfMaterials }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    access: proposed({ decision: DataAccessDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Traceability, type: "computed", place: "inside", by: TraceabilityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: BillOfMaterials, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DisclosureLevelsControl, source: E2_1_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11750, name: "Review and approve data access requests"
// APQC PCF 8.0, element 11750, definition: "Determining the requests pertaining to data accessibility. Review the requester details based on internal data security policies and permit data access only if internal policies and data access parameters are met."
// Ours, printed from the slots below, name: "Answer each request for access to product data"
// Ours, printed from the slots below, definition: "Answer each request for access to product data, so that whoever asks for access to product data gets a fair answer in time. Who asks is stated by the request record. What is asked is stated by the request record. What entitles them to it is stated by the request record. Who may answer it is stated by the decision rights record. By when it is answered is stated by nothing, because a request holds no date by which it must be answered. The answer, and why, is stated by the data access decision. It starts when someone asks for access to product data. It reads the product and bill of materials records. It is held to the disclosure levels record. The founder performs it. It records the data access decision."
export const e2_1_4_10: Element = {
  id: "2.1.4.10", level: 4, parent: E2_1_4,
  pcf_id: 11750,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("answer", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: Product, words: "access to product data" }, {
    asker: proposed({ record: Request }, TEMPLATE_DRAFT),
    asked: proposed({ record: Request }, TEMPLATE_DRAFT),
    entitled: proposed({ record: Request }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ none: "a request holds no date by which it must be answered" }, TEMPLATE_DRAFT),
    answer: proposed({ decision: DataAccessDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DataAccessDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DisclosureLevelsControl, source: E2_1_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "request", ref: DataAccessRequested }], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
