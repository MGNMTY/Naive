// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E4_3, E4_3_1, E4_3_1_1, E4_3_1_5, E4_3_1_6, E4_3_2_6, E4_3_4, E4_3_4_2, E4_4_3_1 } from "./handles.ts";
import { E13_7_3 } from "../../capabilities/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ForecastTemplate, InformationTemplate, OrderTemplate, PlanTemplate, RequestTemplate, ScheduleTemplate } from "../../metamodel/head-nouns.ts";
import { BillOfMaterials } from "../../../records/types/bill-of-materials.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { InventoryItem } from "../../../records/types/inventory-item.record.ts";
import { Lot } from "../../../records/types/lot.record.ts";
import { MaintenancePlan } from "../../../records/types/maintenance-plan.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { ProductionOrder } from "../../../records/types/production-order.record.ts";
import { StockCount } from "../../../records/types/stock-count.record.ts";
import { WorkOrder } from "../../../records/types/work-order.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const LotTraceComputation = owed("lot-trace", "computation", "a computation with no module yet");
const PlantModelComputation = owed("plant-model", "computation", "a computation with no module yet");
const ProductionPerformanceComputation = owed("production-performance", "computation", "a computation with no module yet");
const StockPositionComputation = owed("stock-position", "computation", "a computation with no module yet");
const FunctionSwitchControl = owed("function-switch", "control", "a rule the function views name, with no module yet", "function switch");
const MasterProductionScheduleDocument = owed("master-production-schedule", "document-kind", "a document kind with no module yet", "master production schedule");
const PlantModel = owed("plant-model", "record-type", "a derived record type with no module yet");
const ProductionStrategy = owed("production-strategy", "record-type", "the function views name it; its schema is not built");
const StockPosition = owed("stock-position", "record-type", "a derived record type with no module yet");
const MaintenanceRequest = owed("maintenance", "request", "a request kind with no module yet", "maintenance");
const SupplyChainAgent = owed("supply-chain-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const EquipmentAvailabilityChanged = owed("equipment-availability-changed", "trigger", "an event with no module yet", "equipment availability changes");
const ProductionOrderEnteredShortHorizon = owed("production-order-entered-short-horizon", "trigger", "a schedule with no module yet", "planned production orders enter the short horizon");

// APQC PCF 8.0, element 10303, name: "Schedule production"
// APQC PCF 8.0, element 10303, definition: "Scheduling the production of final products. Generate a detailed schedule plan. Create and release production orders and lots. Schedule the planned and unplanned maintenance orders."
// Ours, printed from the slots below, name: "Set and release the schedule for all production"
// Ours, printed from the slots below, definition: "Set and release the schedule for all production, so that everyone and everything all production needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the production order record. When each item starts and ends is stated by the production order record. Who and what each item needs is stated by the bill of materials record and the fixed asset record. What must come before what is stated by the production strategy record. What gives way when two collide is stated by nothing, because no record says which batch gives way when two need the same machine or material. An item is moved only by the permission record. It starts when planned production orders enter the short horizon or equipment availability changes. It reads the production order, bill of materials, production strategy, inventory item, stock position and fixed asset records. It is held to the function switch record. The supply chain agent performs it. It writes the production order and lot records. It raises a maintenance request. It computes plant model."
export const e4_3_1: Element = {
  id: "4.3.1", level: 3, parent: E4_3,
  pcf_id: 10303,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("set and release", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: ProductionOrder, words: "all production" }, {
    items: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    times: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    uses: proposed([{ record: BillOfMaterials }, { record: FixedAsset }], TEMPLATE_DRAFT),
    order: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
    clash: proposed({ none: "no record says which batch gives way when two need the same machine or material" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProductionOrder, type: "stored", place: "inside" },
    { record: Lot, type: "stored", place: "inside" },
    { record: PlantModel, type: "computed", place: "inside", by: PlantModelComputation },
    { record: MaintenanceRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: ProductionOrder, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
    { record: ProductionStrategy, place: "inside" },
    { record: InventoryItem, place: "inside" },
    { record: StockPosition, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: FunctionSwitchControl, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: ProductionOrderEnteredShortHorizon },
    { kind: "event", ref: EquipmentAvailabilityChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E4_3_4,"kind":"input"},{"to":E13_7_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 19563, name: "Model and simulate plant"
// APQC PCF 8.0, element 19563, definition: "Creating a representation of plant facilities to optimize material flow, resource utilization, and logistics for all levels of plant planning from global production facilities, through local plants, to specific lines and enabling the comparison of production alternatives."
// Ours, printed from the slots below, name: "Model the forecast of output and bottlenecks on the production floor"
// Ours, printed from the slots below, definition: "Model the forecast of output and bottlenecks on the production floor, so that the business prepares for the output and bottlenecks on the production floor it is likely to see, and learns how far off it was. What is expected is stated by plant model, which activity 4.3.1.1 computes. The period it is for is stated by nothing, because the design sets no period for the model of the production floor. It is worked out from the fixed asset record and the production strategy record. What it takes for granted is stated by the production strategy record. The certainty is stated by nothing, because the design does not say how sure the model is. How far off it turned out is seen from production performance, which activity 4.3.2.6 computes. It starts when planned production orders enter the short horizon or equipment availability changes. It reads the fixed asset and production strategy records. It is held to the function switch record. The supply chain agent performs it. It computes plant model."
export const e4_3_1_1: Element = {
  id: "4.3.1.1", level: 4, parent: E4_3_1,
  pcf_id: 19563,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("model", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ForecastTemplate, { of: FixedAsset, words: "output and bottlenecks on the production floor" }, {
    figure: proposed({ computed: PlantModelComputation, from: E4_3_1_1 }, TEMPLATE_DRAFT),
    horizon: proposed({ none: "the design sets no period for the model of the production floor" }, TEMPLATE_DRAFT),
    basis: proposed([{ record: FixedAsset }, { record: ProductionStrategy }], TEMPLATE_DRAFT),
    assumes: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
    sure: proposed({ none: "the design does not say how sure the model is" }, TEMPLATE_DRAFT),
    error: proposed({ computed: ProductionPerformanceComputation, from: E4_3_2_6 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PlantModel, type: "computed", place: "inside", by: PlantModelComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: ProductionStrategy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10306, name: "Generate line level plan"
// APQC PCF 8.0, element 10306, definition: "Initiating the line-level plan for production. Break down the production schedule into specific lines, specifying the various objectives the production schedule."
// Ours, printed from the slots below, name: "Draw up the plan for one production line"
// Ours, printed from the slots below, definition: "Draw up the plan for one production line, so that those who work on one production line reach one result by a date, and each knows their part. The result it is meant to reach is stated by the production strategy record. The work that gets there is stated by the production order record. Who does each part is stated by the production order record. By when each part is done is stated by the production order record. The money and hours it may use are stated by the bill of materials record. What it takes for granted is stated by plant model, which activity 4.3.1.1 computes. Whether it is on course is seen from production performance, which activity 4.3.2.6 computes. It is approved only by the permission record. It starts when the plant model record is written. It reads the production order, production strategy and plant model records. It is held to the function switch record. The supply chain agent performs it. It writes the production order record."
export const e4_3_1_2: Element = {
  id: "4.3.1.2", level: 4, parent: E4_3_1,
  pcf_id: 10306,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: ProductionOrder, words: "one production line" }, {
    result: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
    work: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    who: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    dates: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    cost: proposed({ record: BillOfMaterials }, TEMPLATE_DRAFT),
    assumptions: proposed({ computed: PlantModelComputation, from: E4_3_1_1 }, TEMPLATE_DRAFT),
    progress: proposed({ computed: ProductionPerformanceComputation, from: E4_3_2_6 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductionOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductionOrder, place: "inside" },
    { record: ProductionStrategy, place: "inside" },
    { record: PlantModel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10307, name: "Generate detailed schedule"
// APQC PCF 8.0, element 10307, definition: "Broadening the line-level plan. Specify all the individual production processes, along with the timing and the duration to come up with a working schedule that tracks the whole process and any deviations that might occur."
// Ours, printed from the slots below, name: "Work out the schedule for each step of making a batch"
// Ours, printed from the slots below, definition: "Work out the schedule for each step of making a batch, so that everyone and everything each step of making a batch needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the process record. When each item starts and ends is stated by the production order record. Who and what each item needs is stated by the bill of materials record and the fixed asset record. What must come before what is stated by the process record. What gives way when two collide is stated by nothing, because no record says which step gives way when two need the same machine. An item is moved only by the permission record. It starts when the plant model record is written. It reads the production order, bill of materials, fixed asset and plant model records. It is held to the function switch record. The supply chain agent performs it. It writes the production order record."
export const e4_3_1_3: Element = {
  id: "4.3.1.3", level: 4, parent: E4_3_1,
  pcf_id: 10307,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: ProductionOrder, words: "each step of making a batch" }, {
    items: proposed({ record: Process }, TEMPLATE_DRAFT),
    times: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    uses: proposed([{ record: BillOfMaterials }, { record: FixedAsset }], TEMPLATE_DRAFT),
    order: proposed({ record: Process }, TEMPLATE_DRAFT),
    clash: proposed({ none: "no record says which step gives way when two need the same machine" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductionOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductionOrder, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: PlantModel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10308, name: "Schedule production orders and create lots"
// APQC PCF 8.0, element 10308, definition: "Creating a schedule to commence production of orders received, and creating lots to consolidate the processing. Plan when the production orders are to be initiated by commencing the operations for processing products/services. Specify which materials to produce, where to produce them, which operations will facilitate this, and on which date production is to start. Define the size of production lots, demarcating the durations of batch production."
// Ours, printed from the slots below, name: "Set the schedule for each batch waiting to be made"
// Ours, printed from the slots below, definition: "Set the schedule for each batch waiting to be made, so that everyone and everything each batch waiting to be made needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the production order record. When each item starts and ends is stated by the production order record. Who and what each item needs is stated by the bill of materials record and stock position, which activity 4.4.3.1 computes. What must come before what is stated by nothing, because no record says which batch must be made before another. What gives way when two collide is stated by nothing, because no record says which batch gives way when material is short. An item is moved only by the permission record. Its other object is the information about the numbered lot each batch will be made as, so that anyone who may see it can rely on what is on record about the numbered lot each batch will be made as. What it says is stated by the lot record. Where it comes from is stated by the production order record. What it is used for is stated by lot trace, which activity 4.3.4.2 computes. That it is right is shown by the stock count record. Who may see and change it is stated by the permission record. How long it is kept is stated by the obligation record. It starts when planned production orders enter the short horizon or equipment availability changes. It reads the production order, bill of materials, inventory item and stock position records. It is held to the function switch record. The supply chain agent performs it. It writes the production order and lot records."
export const e4_3_1_4: Element = {
  id: "4.3.1.4", level: 4, parent: E4_3_1,
  pcf_id: 10308,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: ProductionOrder, words: "each batch waiting to be made" }, {
    items: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    times: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    uses: proposed([{ record: BillOfMaterials }, { computed: StockPositionComputation, from: E4_4_3_1 }], TEMPLATE_DRAFT),
    order: proposed({ none: "no record says which batch must be made before another" }, TEMPLATE_DRAFT),
    clash: proposed({ none: "no record says which batch gives way when material is short" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(InformationTemplate, { of: Lot, words: "the numbered lot each batch will be made as" }, {
      holds: proposed({ record: Lot }, TEMPLATE_DRAFT),
      source: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
      used_for: proposed({ computed: LotTraceComputation, from: E4_3_4_2 }, TEMPLATE_DRAFT),
      correct: proposed({ record: StockCount }, TEMPLATE_DRAFT),
      access: proposed({ record: Permission }, TEMPLATE_DRAFT),
      kept_until: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProductionOrder, type: "stored", place: "inside" },
    { record: Lot, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductionOrder, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
    { record: InventoryItem, place: "inside" },
    { record: StockPosition, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10315, name: "Plan for preventive maintenance"
// APQC PCF 8.0, element 10315, definition: "Scheduling planned maintenance of the production equipment."
// Ours, printed from the slots below, name: "Raise each request for upkeep of a machine before it breaks down"
// Ours, printed from the slots below, definition: "Raise each request for upkeep of a machine before it breaks down, so that whoever asks for upkeep of a machine before it breaks down gets a fair answer in time. Who asks is stated by a maintenance request that activity 4.3.1.5 raises. What is asked is stated by a maintenance request that activity 4.3.1.5 raises. What entitles them to it is stated by the maintenance plan record. Who may answer it is stated by the decision rights record. By when it is answered is stated by the production order record and the maintenance plan record. The answer, and why, is stated by the work order record. It starts when the production order record is written. It reads the fixed asset and production order records. It is held to the function switch record. The supply chain agent performs it. It raises a maintenance request."
export const e4_3_1_5: Element = {
  id: "4.3.1.5", level: 4, parent: E4_3_1,
  pcf_id: 10315,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("raise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: FixedAsset, words: "upkeep of a machine before it breaks down" }, {
    asker: proposed({ request: MaintenanceRequest, raised_by: E4_3_1_5 }, TEMPLATE_DRAFT),
    asked: proposed({ request: MaintenanceRequest, raised_by: E4_3_1_5 }, TEMPLATE_DRAFT),
    entitled: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed([{ record: ProductionOrder }, { record: MaintenancePlan }], TEMPLATE_DRAFT),
    answer: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MaintenanceRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: ProductionOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10316, name: "Request unplanned maintenance"
// APQC PCF 8.0, element 10316, definition: "Scheduling requested maintenance in order to address breakdowns where repairs or corrective remedies are needed immediately. Create a scheme for undertaking unplanned maintenance work on equipment/machinery that has come to be in urgent need for it. Express turnaround to redress using specialized personnel."
// Ours, printed from the slots below, name: "Raise each request for urgent repair of a machine that has broken down"
// Ours, printed from the slots below, definition: "Raise each request for urgent repair of a machine that has broken down, so that whoever asks for urgent repair of a machine that has broken down gets a fair answer in time. Who asks is stated by a maintenance request that activity 4.3.1.6 raises. What is asked is stated by a maintenance request that activity 4.3.1.6 raises. What entitles them to it is stated by the fixed asset record. Who may answer it is stated by the decision rights record. By when it is answered is stated by the work order record. The answer, and why, is stated by the work order record. It starts when planned production orders enter the short horizon or equipment availability changes. It reads the fixed asset record. It is held to the function switch record. The supply chain agent performs it. It raises a maintenance request."
export const e4_3_1_6: Element = {
  id: "4.3.1.6", level: 4, parent: E4_3_1,
  pcf_id: 10316,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("raise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: FixedAsset, words: "urgent repair of a machine that has broken down" }, {
    asker: proposed({ request: MaintenanceRequest, raised_by: E4_3_1_6 }, TEMPLATE_DRAFT),
    asked: proposed({ request: MaintenanceRequest, raised_by: E4_3_1_6 }, TEMPLATE_DRAFT),
    entitled: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    answer: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MaintenanceRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: FixedAsset, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to redress", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10309, name: "Release production orders and create lots"
// APQC PCF 8.0, element 10309, definition: "Initiating the delivery of production orders, and creating lots. Communicate the order that specifies which material to produce, where to produce it, which operations to require, and on which date production takes place. Define how to settle the order costs. Create production lots, which is a particular production unit of an assembly that is planned and manufactured."
// Ours, printed from the slots below, name: "Release each order for a batch that is ready to be made"
// Ours, printed from the slots below, definition: "Release each order for a batch that is ready to be made, so that what was ordered of a batch that is ready to be made arrives, complete and on time, and is paid for once. Who orders, and from whom, is stated by the production order record. What is ordered, and how much, is stated by the production order record and the bill of materials record. What it costs is stated by the bill of materials record. Where and by when it arrives is stated by the master production schedule record. Its progress is stated by the production order record. What happens when it is late, wrong or sent back is stated by nothing, because no record says what happens to a batch that is held back or made late. Its other object is the information about the numbered lot opened as each batch is released, so that anyone who may see it can rely on what is on record about the numbered lot opened as each batch is released. What it says is stated by the lot record. Where it comes from is stated by the production order record. What it is used for is stated by lot trace, which activity 4.3.4.2 computes. That it is right is shown by the stock count record. Who may see and change it is stated by the permission record. How long it is kept is stated by the obligation record. It starts when planned production orders enter the short horizon or equipment availability changes. It reads the production order, lot, bill of materials and stock position records. It is held to the function switch record. The supply chain agent performs it. It writes the production order and lot records."
export const e4_3_1_7: Element = {
  id: "4.3.1.7", level: 4, parent: E4_3_1,
  pcf_id: 10309,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("release", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(OrderTemplate, { of: ProductionOrder, words: "a batch that is ready to be made" }, {
    parties: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    items: proposed([{ record: ProductionOrder }, { record: BillOfMaterials }], TEMPLATE_DRAFT),
    price: proposed({ record: BillOfMaterials }, TEMPLATE_DRAFT),
    delivery: proposed({ record: MasterProductionScheduleDocument }, TEMPLATE_DRAFT),
    state: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    short: proposed({ none: "no record says what happens to a batch that is held back or made late" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(InformationTemplate, { of: Lot, words: "the numbered lot opened as each batch is released" }, {
      holds: proposed({ record: Lot }, TEMPLATE_DRAFT),
      source: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
      used_for: proposed({ computed: LotTraceComputation, from: E4_3_4_2 }, TEMPLATE_DRAFT),
      correct: proposed({ record: StockCount }, TEMPLATE_DRAFT),
      access: proposed({ record: Permission }, TEMPLATE_DRAFT),
      kept_until: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProductionOrder, type: "stored", place: "inside" },
    { record: Lot, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductionOrder, place: "inside" },
    { record: Lot, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
    { record: StockPosition, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
