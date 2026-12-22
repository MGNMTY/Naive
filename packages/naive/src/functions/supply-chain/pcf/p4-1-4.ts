// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E4, E4_1, E4_1_4, E4_1_4_1, E4_3_2_6, E4_4_3_1 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ScheduleTemplate, SystemTemplate } from "../../metamodel/head-nouns.ts";
import { BillOfMaterials } from "../../../records/types/bill-of-materials.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Forecast } from "../../../records/types/forecast.record.ts";
import { ProcurementPlan } from "../../../records/types/procurement-plan.record.ts";
import { ProductionOrder } from "../../../records/types/production-order.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ProductionNetworkModelComputation = owed("production-network-model", "computation", "a computation with no module yet");
const ProductionPerformanceComputation = owed("production-performance", "computation", "a computation with no module yet");
const StockPositionComputation = owed("stock-position", "computation", "a computation with no module yet");
const FunctionSwitchControl = owed("function-switch", "control", "a rule the function views name, with no module yet", "function switch");
const MasterProductionScheduleDocument = owed("master-production-schedule", "document-kind", "a document kind with no module yet", "master production schedule");
const AvailableToPromise = owed("available-to-promise", "record-type", "a derived record type with no module yet");
const ProductionNetworkModel = owed("production-network-model", "record-type", "a derived record type with no module yet");
const ProductionStrategy = owed("production-strategy", "record-type", "the function views name it; its schema is not built");
const StockPosition = owed("stock-position", "record-type", "a derived record type with no module yet");
const SupplyChainAgent = owed("supply-chain-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ConstrainedMaterialsPlanAccepted = owed("constrained-materials-plan-accepted", "trigger", "an event with no module yet", "the constrained materials plan is accepted");
const DemandForecastAccepted = owed("demand-forecast-accepted", "trigger", "an event with no module yet", "a demand forecast is accepted");
const ShortHorizonWeekEnded = owed("short-horizon-week-ended", "trigger", "a schedule with no module yet", "a week of the short horizon closes");

// APQC PCF 8.0, element 10224, name: "Create and manage master production schedule"
// APQC PCF 8.0, element 10224, definition: "Taking care of the master production plan. The master production includes creation and implementation of the site-level production plan, as well as management of the inventory that is currently in the production process."
// Ours, printed from the slots below, name: "Create and manage the schedule for making products"
// Ours, printed from the slots below, definition: "Create and manage the schedule for making products, so that everyone and everything making products needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the production order record. When each item starts and ends is stated by the production order record. Who and what each item needs is stated by the bill of materials record and production network model, which activity 4.1.4.1 computes. What must come before what is stated by the master production schedule record. What gives way when two collide is stated by the production strategy record. An item is moved only by the decision rights record. It starts when a demand forecast is accepted, the constrained materials plan is accepted or a week of the short horizon closes. It reads the forecast, procurement plan, production strategy, bill of materials, stock position and available to promise records. It is held to the function switch and production strategy records. The supply chain agent performs it. It writes the production order record. It computes production network model. It compiles master production schedule."
export const e4_1_4: Element = {
  id: "4.1.4", level: 3, parent: E4_1,
  pcf_id: 10224,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("create and manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: ProductionOrder, words: "making products" }, {
    items: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    times: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    uses: proposed([{ record: BillOfMaterials }, { computed: ProductionNetworkModelComputation, from: E4_1_4_1 }], TEMPLATE_DRAFT),
    order: proposed({ record: MasterProductionScheduleDocument }, TEMPLATE_DRAFT),
    clash: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProductionOrder, type: "stored", place: "inside" },
    { record: ProductionNetworkModel, type: "computed", place: "inside", by: ProductionNetworkModelComputation },
    { record: MasterProductionScheduleDocument, type: "compiled", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Forecast, place: "inside" },
    { record: ProcurementPlan, place: "inside" },
    { record: ProductionStrategy, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
    { record: StockPosition, place: "inside" },
    { record: AvailableToPromise, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: ProductionStrategy, source: E4 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: DemandForecastAccepted },
    { kind: "event", ref: ConstrainedMaterialsPlanAccepted },
    { kind: "schedule", ref: ShortHorizonWeekEnded },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20023, name: "Model production network to enable simulation and optimization"
// APQC PCF 8.0, element 20023, definition: "Create representative logical system that provides the framework to attain strategic objectives based on resources, product volumes, and processes. Provides the general sequential flow and capacity requirement relationships among raw materials, parts, resources, finished products, and product families."
// Ours, printed from the slots below, name: "Model the system for making products across sites and suppliers"
// Ours, printed from the slots below, definition: "Model the system for making products across sites and suppliers, so that those who rely on making products across sites and suppliers can count on it to work, and know what happens when it does not. What it does for its users is stated by the production strategy record. What it is made of is stated by the production strategy record and the bill of materials record. What it is connected to is stated by production network model, which activity 4.1.4.1 computes. Who uses it is stated by the production order record. How well it is working is seen from production performance, which activity 4.3.2.6 computes. What happens when it fails is stated by nothing, because no record says what follows when one site or supplier fails. Who answers for it is stated by nothing, because no record names who answers for the whole network. It starts when a demand forecast is accepted, the constrained materials plan is accepted or a week of the short horizon closes. It reads the production strategy and bill of materials records. It is held to the function switch and production strategy records. The supply chain agent performs it. It computes production network model."
export const e4_1_4_1: Element = {
  id: "4.1.4.1", level: 4, parent: E4_1_4,
  pcf_id: 20023,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("model", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(SystemTemplate, { of: ProductionStrategy, words: "making products across sites and suppliers" }, {
    does: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
    parts: proposed([{ record: ProductionStrategy }, { record: BillOfMaterials }], TEMPLATE_DRAFT),
    connects: proposed({ computed: ProductionNetworkModelComputation, from: E4_1_4_1 }, TEMPLATE_DRAFT),
    users: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    state: proposed({ computed: ProductionPerformanceComputation, from: E4_3_2_6 }, TEMPLATE_DRAFT),
    failure: proposed({ none: "no record says what follows when one site or supplier fails" }, TEMPLATE_DRAFT),
    owner: proposed({ none: "no record names who answers for the whole network" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductionNetworkModel, type: "computed", place: "inside", by: ProductionNetworkModelComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductionStrategy, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("enable simulation", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20024, name: "Create master production schedule"
// APQC PCF 8.0, element 20024, definition: "Creating the plan for internal activities such as production, inventory, and staffing. Include forecasted quantity of items to produce based on inputs from sales planning, demand planning/forecasting, and supply chain partners."
// Ours, printed from the slots below, name: "Create the schedule for each batch to make in the period ahead"
// Ours, printed from the slots below, definition: "Create the schedule for each batch to make in the period ahead, so that everyone and everything each batch to make in the period ahead needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the production order record. When each item starts and ends is stated by the production order record. Who and what each item needs is stated by the procurement plan record and production network model, which activity 4.1.4.1 computes. What must come before what is stated by the master production schedule record. What gives way when two collide is stated by the production strategy record. An item is moved only by the decision rights record. It starts when the production network model record is written. It reads the forecast, procurement plan, stock position and production network model records. It is held to the production strategy record. The supply chain agent performs it. It writes the production order record. It compiles master production schedule."
export const e4_1_4_2: Element = {
  id: "4.1.4.2", level: 4, parent: E4_1_4,
  pcf_id: 20024,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ScheduleTemplate, { of: Forecast, words: "each batch to make in the period ahead" }, {
    items: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    times: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    uses: proposed([{ record: ProcurementPlan }, { computed: ProductionNetworkModelComputation, from: E4_1_4_1 }], TEMPLATE_DRAFT),
    order: proposed({ record: MasterProductionScheduleDocument }, TEMPLATE_DRAFT),
    clash: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProductionOrder, type: "stored", place: "inside" },
    { record: MasterProductionScheduleDocument, type: "compiled", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Forecast, place: "inside" },
    { record: ProcurementPlan, place: "inside" },
    { record: StockPosition, place: "inside" },
    { record: ProductionNetworkModel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: ProductionStrategy, source: E4_1_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 17041, name: "Maintain master production schedule"
// APQC PCF 8.0, element 17041, definition: "Supervising and overseeing the plan for internal activities such as production, inventory, and staffing. Set the quantity of items to produce each week of a short-range planning horizon."
// Ours, printed from the slots below, name: "Maintain the schedule for each batch already planned"
// Ours, printed from the slots below, definition: "Maintain the schedule for each batch already planned, so that everyone and everything each batch already planned needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the production order record. When each item starts and ends is stated by the production order record. Who and what each item needs is stated by the procurement plan record and stock position, which activity 4.4.3.1 computes. What must come before what is stated by the master production schedule record. What gives way when two collide is stated by the production strategy record. An item is moved only by the decision rights record. It starts when a demand forecast is accepted, the constrained materials plan is accepted or a week of the short horizon closes. It reads the production order, forecast, procurement plan, stock position and available to promise records. It is held to the production strategy record. The supply chain agent performs it. It writes the production order record. It compiles master production schedule."
export const e4_1_4_3: Element = {
  id: "4.1.4.3", level: 4, parent: E4_1_4,
  pcf_id: 17041,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ScheduleTemplate, { of: ProductionOrder, words: "each batch already planned" }, {
    items: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    times: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    uses: proposed([{ record: ProcurementPlan }, { computed: StockPositionComputation, from: E4_4_3_1 }], TEMPLATE_DRAFT),
    order: proposed({ record: MasterProductionScheduleDocument }, TEMPLATE_DRAFT),
    clash: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProductionOrder, type: "stored", place: "inside" },
    { record: MasterProductionScheduleDocument, type: "compiled", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductionOrder, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: ProcurementPlan, place: "inside" },
    { record: StockPosition, place: "inside" },
    { record: AvailableToPromise, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: ProductionStrategy, source: E4_1_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
