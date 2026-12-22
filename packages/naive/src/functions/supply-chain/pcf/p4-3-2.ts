// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E4_1_5, E4_3, E4_3_2, E4_3_2_3, E4_3_2_5, E4_3_2_5_1, E4_3_2_5_2, E4_3_2_5_3, E4_3_2_5_4, E4_3_2_6, E4_3_3, E4_3_4, E4_4_3, E4_4_4 } from "./handles.ts";
import { E10_4_3 } from "../../assets/pcf/handles.ts";
import { E13_3_2, E13_7_3, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { E9_1_3, E9_11_3 } from "../../finance/pcf/handles.ts";
import { E3_5_6, E3_5_7, E3_5_8 } from "../../marketing-and-sales/pcf/handles.ts";
import { E5_4_3 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ControlTemplate, InventoryTemplate, IssueTemplate, PerformanceTemplate, ProcessTemplate } from "../../metamodel/head-nouns.ts";
import { BillOfMaterials } from "../../../records/types/bill-of-materials.record.ts";
import { CorrectiveAction } from "../../../records/types/corrective-action.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Inspection } from "../../../records/types/inspection.record.ts";
import { InventoryItem } from "../../../records/types/inventory-item.record.ts";
import { Lot } from "../../../records/types/lot.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { ProductionOrder } from "../../../records/types/production-order.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { Shipment } from "../../../records/types/shipment.record.ts";
import { StockCount } from "../../../records/types/stock-count.record.ts";
import { WorkOrder } from "../../../records/types/work-order.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ProductionPerformanceComputation = owed("production-performance", "computation", "a computation with no module yet");
const FunctionSwitchControl = owed("function-switch", "control", "a rule the function views name, with no module yet", "function switch");
const ProductionPerformance = owed("production-performance", "record-type", "a derived record type with no module yet");
const ProductionStrategy = owed("production-strategy", "record-type", "the function views name it; its schema is not built");
const QualityStandard = owed("quality-standard", "record-type", "the function views name it; its schema is not built");
const MaintenanceRequest = owed("maintenance", "request", "a request kind with no module yet", "maintenance");
const FloorWorker = owed("floor-worker", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ProductionOrderReleased = owed("production-order-released", "trigger", "an event with no module yet", "a production order is released");

// APQC PCF 8.0, element 10304, name: "Produce/Assemble product"
// APQC PCF 8.0, element 10304, definition: "Manufacturing the product. Convert the raw materials to develop consumer-ready products. Manage the raw materials to implement the detailed production schedule. Reproduce defectives to establish and remediate cause. Ensure production optimization and benchmark performance. Suggested KPIs"
// Ours, printed from the slots below, name: "Run the process for making the product"
// Ours, printed from the slots below, definition: "Run the process for making the product, so that making the product comes out the same way each time, whoever does the work. What starts it is stated by the production order record. What it takes in is stated by the bill of materials record, the inventory item record and the fixed asset record. The steps are stated by the process record. The rules it is held to are stated by the quality standard record. What comes out is stated by the lot record and the production order record. Whether it goes right is seen from production performance, which activity 4.3.2.6 computes. Who answers for it is stated by the process record. It starts when a production order is released. It reads the production order, lot, bill of materials, inventory item, quality standard and fixed asset records. It is held to the function switch record. The floor worker performs it. It writes the production order and lot records. It raises a maintenance request. It computes production performance."
export const e4_3_2: Element = {
  id: "4.3.2", level: 3, parent: E4_3,
  pcf_id: 10304,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.52), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Product, words: "making the product" }, {
    start: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    uses: proposed([{ record: BillOfMaterials }, { record: InventoryItem }, { record: FixedAsset }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed({ record: QualityStandard }, TEMPLATE_DRAFT),
    result: proposed([{ record: Lot }, { record: ProductionOrder }], TEMPLATE_DRAFT),
    watched: proposed({ computed: ProductionPerformanceComputation, from: E4_3_2_6 }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProductionOrder, type: "stored", place: "inside" },
    { record: Lot, type: "stored", place: "inside" },
    { record: ProductionPerformance, type: "computed", place: "inside", by: ProductionPerformanceComputation },
    { record: MaintenanceRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: ProductionOrder, place: "inside" },
    { record: Lot, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
    { record: InventoryItem, place: "inside" },
    { record: QualityStandard, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: FunctionSwitchControl, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: FloorWorker, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: ProductionOrderReleased }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to establish and remediate cause", DEFINITION_CUE, 0.95, ["grounded"]),
  arrows: proposed([{"to":E3_5_6,"kind":"input"},{"to":E4_3_3,"kind":"input"},{"to":E4_3_4,"kind":"input"},{"to":E4_4_4,"kind":"input"},{"to":E5_4_3,"kind":"input"},{"to":E10_4_3,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E3_5_8,"kind":"input"},{"to":E4_4_3,"kind":"input"},{"to":E9_1_3,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E4_1_5,"kind":"input"},{"to":E9_11_3,"kind":"input"},{"to":E13_3_2,"kind":"input"},{"to":E3_5_7,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 10310, name: "Manage raw material inventory"
// APQC PCF 8.0, element 10310, definition: "Administering the inventory of raw materials. Manage the total cost of all component parts in stock but not yet used. Manage the cost of the direct materials (i.e., materials incorporated into the final product) and indirect materials (i.e., materials not incorporated into the final product but consumed during the production process)."
// Ours, printed from the slots below, name: "Keep and issue the inventory of raw material for making the product"
// Ours, printed from the slots below, definition: "Keep and issue the inventory of raw material for making the product, so that there is enough raw material for making the product when it is needed, and no money sits in what is not. What is held, and how much, is stated by the inventory item record. Its place is stated by the inventory item record. What comes in and goes out is stated by the lot record and the shipment record. When more is ordered is stated by the inventory item record. What it is worth is stated by the purchase order record. That the count is right is shown by the stock count record. It starts when a production order is released. It reads the production order, bill of materials, inventory item and lot records. It is held to the function switch record. The floor worker performs it. It writes the lot record."
export const e4_3_2_1: Element = {
  id: "4.3.2.1", level: 4, parent: E4_3_2,
  pcf_id: 10310,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("keep and issue", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InventoryTemplate, { of: InventoryItem, words: "raw material for making the product" }, {
    what: proposed({ record: InventoryItem }, TEMPLATE_DRAFT),
    where: proposed({ record: InventoryItem }, TEMPLATE_DRAFT),
    moves: proposed([{ record: Lot }, { record: Shipment }], TEMPLATE_DRAFT),
    reorder: proposed({ record: InventoryItem }, TEMPLATE_DRAFT),
    worth: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    checked: proposed({ record: StockCount }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Lot, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductionOrder, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
    { record: InventoryItem, place: "inside" },
    { record: Lot, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FloorWorker, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10311, name: "Execute detailed line schedule"
// APQC PCF 8.0, element 10311, definition: "Creating and implementing the detailed line production schedule on the ground level."
// Ours, printed from the slots below, name: "Run the process for a batch on its production line"
// Ours, printed from the slots below, definition: "Run the process for a batch on its production line, so that a batch on its production line comes out the same way each time, whoever does the work. What starts it is stated by the production order record. What it takes in is stated by the bill of materials record and the lot record. The steps are stated by the process record. The rules it is held to are stated by the quality standard record. What comes out is stated by the production order record and the lot record. Whether it goes right is seen from production performance, which activity 4.3.2.5 computes. Who answers for it is stated by the production order record. It starts when a production order is released. It reads the production order, lot and bill of materials records. It is held to the function switch record. The floor worker performs it. It writes the production order and lot records."
export const e4_3_2_2: Element = {
  id: "4.3.2.2", level: 4, parent: E4_3_2,
  pcf_id: 10311,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: ProductionOrder, words: "a batch on its production line" }, {
    start: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    uses: proposed([{ record: BillOfMaterials }, { record: Lot }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed({ record: QualityStandard }, TEMPLATE_DRAFT),
    result: proposed([{ record: ProductionOrder }, { record: Lot }], TEMPLATE_DRAFT),
    watched: proposed({ computed: ProductionPerformanceComputation, from: E4_3_2_5 }, TEMPLATE_DRAFT),
    owner: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProductionOrder, type: "stored", place: "inside" },
    { record: Lot, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductionOrder, place: "inside" },
    { record: Lot, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FloorWorker, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10319, name: "Report maintenance issues"
// APQC PCF 8.0, element 10319, definition: "Recording and reporting any deviations or issues in the maintenance schedule, in the performance to the production management team, and for unplanned maintenance."
// Ours, printed from the slots below, name: "Report each issue with a machine that shows a fault during a run"
// Ours, printed from the slots below, definition: "Report each issue with a machine that shows a fault during a run, so that what has gone wrong with a machine that shows a fault during a run is put right, and does not come back. What went wrong is stated by a maintenance request that activity 4.3.2.3 raises. Whom it harms, and how badly, is stated by the production order record. Why it happened is stated by the work order record. What puts it right is stated by the work order record. Who answers for it is stated by the fixed asset record. That it is over is shown by the work order record. It starts when the production order record is written. It reads the fixed asset and production order records. It is held to the function switch record. The floor worker performs it. It raises a maintenance request."
export const e4_3_2_3: Element = {
  id: "4.3.2.3", level: 4, parent: E4_3_2,
  pcf_id: 10319,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("report", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(IssueTemplate, { of: FixedAsset, words: "a machine that shows a fault during a run" }, {
    what: proposed({ request: MaintenanceRequest, raised_by: E4_3_2_3 }, TEMPLATE_DRAFT),
    harmed: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    cause: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    fix: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    owner: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MaintenanceRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: ProductionOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FloorWorker, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10313, name: "Rerun defective items"
// APQC PCF 8.0, element 10313, definition: "Reproducing the items produced defectively. Assess the produced items by conducting quality and standardization tests in order to diagnose any discrepancies. Reproduce defective items."
// Ours, printed from the slots below, name: "Put right each issue with a unit that came out defective and must be made again"
// Ours, printed from the slots below, definition: "Put right each issue with a unit that came out defective and must be made again, so that what has gone wrong with a unit that came out defective and must be made again is put right, and does not come back. What went wrong is stated by the inspection record. Whom it harms, and how badly, is stated by the production order record. Why it happened is stated by the corrective action record. What puts it right is stated by the production order record. Who answers for it is stated by the production order record. That it is over is shown by the inspection record. It starts when the lot record is written. It reads the production order, lot and quality standard records. It is held to the function switch record. The floor worker performs it. It writes the production order record."
export const e4_3_2_4: Element = {
  id: "4.3.2.4", level: 4, parent: E4_3_2,
  pcf_id: 10313,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("put right", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: Lot, words: "a unit that came out defective and must be made again" }, {
    what: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    harmed: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    cause: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    fix: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    owner: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: Inspection }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductionOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductionOrder, place: "inside" },
    { record: Lot, place: "inside" },
    { record: QualityStandard, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FloorWorker, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("diagnose any discrepancies", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19566, name: "Monitor and optimize production process"
// APQC PCF 8.0, element 19566, definition: "Integrating different resources in the production process: material, personnel, equipment, robotics, etc. Includes automating and controlling the plant, performing advanced process control and real-time optimization. This activity also includes managing plant alarms and alerts."
// Ours, printed from the slots below, name: "Watch and improve the performance of each batch while it is being made"
// Ours, printed from the slots below, definition: "Watch and improve the performance of each batch while it is being made, so that where each batch while it is being made falls short is seen while there is still time to act. What was expected is stated by the bill of materials record and the quality standard record. What happened is stated by the production order record. How far apart the two are is production performance, which activity 4.3.2.5 computes. Why they differ is stated by the work order record. What is done about it is stated by a maintenance request that activity 4.3.2.3 raises. It starts when the production order record is written. It reads the production order, fixed asset and quality standard records. It is held to the function switch record. The floor worker performs it. It computes production performance."
export const e4_3_2_5: Element = {
  id: "4.3.2.5", level: 4, parent: E4_3_2,
  pcf_id: 19566,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.7, ["stable"]), content: proposed("watch and improve", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: ProductionOrder, words: "each batch while it is being made" }, {
    expected: proposed([{ record: BillOfMaterials }, { record: QualityStandard }], TEMPLATE_DRAFT),
    happened: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    gap: proposed({ computed: ProductionPerformanceComputation, from: E4_3_2_5 }, TEMPLATE_DRAFT),
    causes: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    answer: proposed({ request: MaintenanceRequest, raised_by: E4_3_2_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductionPerformance, type: "computed", place: "inside", by: ProductionPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductionOrder, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: QualityStandard, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FloorWorker, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19567, name: "Automate and control plant"
// APQC PCF 8.0, element 19567, definition: "Creating and applying technology to monitor and control the production and delivery of products and services. Automation involves a broad range of technologies."
// Ours, printed from the slots below, name: "Automate the controls on the running of the machines"
// Ours, printed from the slots below, definition: "Automate the controls on the running of the machines, so that a mistake or a fraud in the running of the machines is stopped, or seen soon after. The risk it holds down is stated by the risk record. What it checks or limits is stated by the production order record. It is performed by the fixed asset record. When it runs is stated by the production order record. That it ran is shown by production performance, which task 4.3.2.5.1 computes. What follows when it fails is stated by a maintenance request that activity 4.3.2.3 raises. It starts when the production order record is written. It reads the production order and fixed asset records. It is held to the function switch record. The floor worker performs it. It computes production performance."
export const e4_3_2_5_1: Element = {
  id: "4.3.2.5.1", level: 5, parent: E4_3_2_5,
  pcf_id: 19567,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.61), content: proposed("automate", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ControlTemplate, { of: FixedAsset, words: "the running of the machines" }, {
    risk: proposed({ record: Risk }, TEMPLATE_DRAFT),
    check: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    by: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
    when: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: ProductionPerformanceComputation, from: E4_3_2_5_1 }, TEMPLATE_DRAFT),
    failed: proposed({ request: MaintenanceRequest, raised_by: E4_3_2_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductionPerformance, type: "computed", place: "inside", by: ProductionPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductionOrder, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FloorWorker, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to monitor and control the production and delivery of products and services", DEFINITION_CUE, 0.88, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19568, name: "Perform advanced process control"
// APQC PCF 8.0, element 19568, definition: "Including a broad range of techniques and technologies implemented within industrial process control systems that are routinely reviewed, audited, and improved, advanced process controls typically address particular performance or economic improvement opportunities. An advanced set of process control measures can be used to reduce variation and identify primary improvement options. Results of analysis are fed back into process design for incorporation into production."
// Ours, printed from the slots below, name: "Steady the performance of a production step that starts to vary"
// Ours, printed from the slots below, definition: "Steady the performance of a production step that starts to vary, so that where a production step that starts to vary falls short is seen while there is still time to act. What was expected is stated by the quality standard record. What happened is stated by the production order record. How far apart the two are is production performance, which task 4.3.2.5.2 computes. Why they differ is stated by nothing, because no record says why a step varied from one unit to the next. What is done about it is stated by the process record. It starts when the production order record is written. It reads the production order and quality standard records. It is held to the function switch record. The floor worker performs it. It computes production performance."
export const e4_3_2_5_2: Element = {
  id: "4.3.2.5.2", level: 5, parent: E4_3_2_5,
  pcf_id: 19568,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("steady", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: ProductionOrder, words: "a production step that starts to vary" }, {
    expected: proposed({ record: QualityStandard }, TEMPLATE_DRAFT),
    happened: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    gap: proposed({ computed: ProductionPerformanceComputation, from: E4_3_2_5_2 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why a step varied from one unit to the next" }, TEMPLATE_DRAFT),
    answer: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductionPerformance, type: "computed", place: "inside", by: ProductionPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductionOrder, place: "inside" },
    { record: QualityStandard, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FloorWorker, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to reduce variation and identify primary improvement options", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19569, name: "Perform real-time optimization"
// APQC PCF 8.0, element 19569, definition: "Helping organizations increase performance and efficiency, real-time optimization is a category of closed-loop process control that aims at optimizing process performance in real time for systems. It is normally built upon model-based optimization systems and is usually large scale. Real- time optimization automatically detects errors, and can modify and eliminate both random and non-random errors, as well as analyze and monitor all systems involved."
// Ours, printed from the slots below, name: "Tune the performance of a production line that could run faster or waste less"
// Ours, printed from the slots below, definition: "Tune the performance of a production line that could run faster or waste less, so that where a production line that could run faster or waste less falls short is seen while there is still time to act. What was expected is stated by the bill of materials record. What happened is stated by the production order record. How far apart the two are is production performance, which task 4.3.2.5.3 computes. Why they differ is stated by nothing, because no record says what slowed the line or wasted material. What is done about it is stated by nothing, because the design works out the figure and records no change made to the running line. It starts when the production order record is written. It reads the production order and fixed asset records. It is held to the function switch record. The floor worker performs it. It computes production performance."
export const e4_3_2_5_3: Element = {
  id: "4.3.2.5.3", level: 5, parent: E4_3_2_5,
  pcf_id: 19569,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("tune", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: FixedAsset, words: "a production line that could run faster or waste less" }, {
    expected: proposed({ record: BillOfMaterials }, TEMPLATE_DRAFT),
    happened: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    gap: proposed({ computed: ProductionPerformanceComputation, from: E4_3_2_5_3 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says what slowed the line or wasted material" }, TEMPLATE_DRAFT),
    answer: proposed({ none: "the design works out the figure and records no change made to the running line" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductionPerformance, type: "computed", place: "inside", by: ProductionPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductionOrder, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FloorWorker, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19570, name: "Manage plant alarms and alerts"
// APQC PCF 8.0, element 19570, definition: "Applying human factors and instrumentation engineering and systems thinking to manage the design of an alarm or alert system to increase its usability. Typical challenges include having too many alarms in a plant, poorly designed alarms/alerts, improperly set alarm/alert points, unclear alarm/alert messages, etc. Poor alarm management is one of the leading causes of unplanned downtime."
// Ours, printed from the slots below, name: "Answer each issue with a machine that raises an alarm"
// Ours, printed from the slots below, definition: "Answer each issue with a machine that raises an alarm, so that what has gone wrong with a machine that raises an alarm is put right, and does not come back. What went wrong is stated by production performance, which task 4.3.2.5.4 computes. Whom it harms, and how badly, is stated by the production order record. Why it happened is stated by the work order record. What puts it right is stated by a maintenance request that activity 4.3.2.3 raises. Who answers for it is stated by the fixed asset record. That it is over is shown by the work order record. It starts when the production order record is written. It reads the production order and fixed asset records. It is held to the function switch record. The floor worker performs it. It computes production performance."
export const e4_3_2_5_4: Element = {
  id: "4.3.2.5.4", level: 5, parent: E4_3_2_5,
  pcf_id: 19570,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.63), content: proposed("answer", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: FixedAsset, words: "a machine that raises an alarm" }, {
    what: proposed({ computed: ProductionPerformanceComputation, from: E4_3_2_5_4 }, TEMPLATE_DRAFT),
    harmed: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    cause: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    fix: proposed({ request: MaintenanceRequest, raised_by: E4_3_2_3 }, TEMPLATE_DRAFT),
    owner: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductionPerformance, type: "computed", place: "inside", by: ProductionPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductionOrder, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FloorWorker, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to manage the design of an alarm or alert system to increase its usability", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10314, name: "Assess production performance"
// APQC PCF 8.0, element 10314, definition: "Analyzing and benchmarking the production process to judge its effectiveness and efficiency. Create production metrics to numerically calculate the performance of the production process."
// Ours, printed from the slots below, name: "Assess the performance of production over a period"
// Ours, printed from the slots below, definition: "Assess the performance of production over a period, so that where production over a period falls short is seen while there is still time to act. What was expected is stated by the production strategy record and the bill of materials record. What happened is stated by the production order record. How far apart the two are is production performance, which activity 4.3.2.6 computes. Why they differ is stated by the work order record and the corrective action record. What is done about it is stated by the production strategy record. It starts when the production order record is written. It reads the production order record. It is held to the function switch record. The floor worker performs it. It computes production performance."
export const e4_3_2_6: Element = {
  id: "4.3.2.6", level: 4, parent: E4_3_2,
  pcf_id: 10314,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: Product, words: "production over a period" }, {
    expected: proposed([{ record: ProductionStrategy }, { record: BillOfMaterials }], TEMPLATE_DRAFT),
    happened: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    gap: proposed({ computed: ProductionPerformanceComputation, from: E4_3_2_6 }, TEMPLATE_DRAFT),
    causes: proposed([{ record: WorkOrder }, { record: CorrectiveAction }], TEMPLATE_DRAFT),
    answer: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductionPerformance, type: "computed", place: "inside", by: ProductionPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ProductionOrder, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FloorWorker, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to judge its effectiveness and efficiency", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
