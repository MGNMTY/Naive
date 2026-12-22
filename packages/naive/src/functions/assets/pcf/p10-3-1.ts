// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E10_1_4, E10_3, E10_3_1, E10_3_1_2, E10_3_2, E10_3_2_7, E10_3_3 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ClassificationTemplate, ForecastTemplate, PlanTemplate, PolicyTemplate, ProcessTemplate, ResourceTemplate, ScheduleTemplate, StrategyTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { InventoryItem } from "../../../records/types/inventory-item.record.ts";
import { Lease } from "../../../records/types/lease.record.ts";
import { MaintenancePlan } from "../../../records/types/maintenance-plan.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { WorkOrder } from "../../../records/types/work-order.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const MaintenanceForecastComputation = owed("maintenance-forecast", "computation", "a computation with no module yet");
const MaintenancePerformanceComputation = owed("maintenance-performance", "computation", "a computation with no module yet");
const MaintenanceForecast = owed("maintenance-forecast", "record-type", "a derived record type with no module yet");
const ReplaceInsteadOfRepairRequest = owed("replace-instead-of-repair", "request", "a request kind with no module yet", "replace instead of repair");
const AssetsAgent = owed("assets-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const AssetRegistered = owed("asset-registered", "trigger", "an event with no module yet", "an asset is registered");
const MaintenanceForecastChanged = owed("maintenance-forecast-changed", "trigger", "an event with no module yet", "the maintenance forecast changes");
const PeriodStarted = owed("period-started", "trigger", "a schedule with no module yet", "a period starts");

// APQC PCF 8.0, element 19239, name: "Plan asset maintenance"
// APQC PCF 8.0, element 19239, definition: "Ensuring that necessary resources are available and tasks are prioritized accordingly through planning. Provide strategies and policies that identify tasks that need to be completed, and the resources necessary to fulfill those tasks."
// Ours, printed from the slots below, name: "Make the plan for keeping every asset fit to use"
// Ours, printed from the slots below, definition: "Make the plan for keeping every asset fit to use, so that those who work on keeping every asset fit to use reach one result by a date, and each knows their part. The result it is meant to reach is stated by the maintenance plan record. The work that gets there is stated by the maintenance plan record. Who does each part is stated by the maintenance plan record. By when each part is done is stated by the maintenance plan record. The money and hours it may use are stated by the budget record. What it takes for granted is stated by maintenance forecast, which activity 10.3.1.2 computes. Whether it is on course is seen from maintenance performance, which activity 10.3.2.7 computes. It is approved only by the decision rights record. It starts when an asset is registered, a period starts or the maintenance forecast changes. It reads the fixed asset, work order, lease, supplier and budget records. It is held to the decision rights record. The assets agent performs it. It writes the maintenance plan record. It raises a request to replace instead of repair. It computes maintenance forecast."
export const e10_3_1: Element = {
  id: "10.3.1", level: 3, parent: E10_3,
  pcf_id: 19239,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: MaintenancePlan, words: "keeping every asset fit to use" }, {
    result: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    work: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    who: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    assumptions: proposed({ computed: MaintenanceForecastComputation, from: E10_3_1_2 }, TEMPLATE_DRAFT),
    progress: proposed({ computed: MaintenancePerformanceComputation, from: E10_3_2_7 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: MaintenancePlan, type: "stored", place: "inside" },
    { record: MaintenanceForecast, type: "computed", place: "inside", by: MaintenanceForecastComputation },
    { record: ReplaceInsteadOfRepairRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: WorkOrder, place: "inside" },
    { record: Lease, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Budget, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: AssetRegistered },
    { kind: "schedule", ref: PeriodStarted },
    { kind: "event", ref: MaintenanceForecastChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to fulfill those tasks", DEFINITION_CUE, 0.75, ["grounded"]),
  arrows: proposed([{"to":E10_3_2,"kind":"control"},{"to":E10_3_3,"kind":"control"},{"to":E10_1_4,"kind":"control"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 19240, name: "Develop maintenance strategies"
// APQC PCF 8.0, element 19240, definition: "Creating goals and agendas to better realize the success of the maintenance policies that have been put into place."
// Ours, printed from the slots below, name: "Choose the strategy for keeping each kind of asset fit"
// Ours, printed from the slots below, definition: "Choose the strategy for keeping each kind of asset fit, so that the separate choices about keeping each kind of asset fit pull the same way. The goal it serves is stated by the maintenance plan record. What stands in the way is stated by the work order record. The approach chosen is stated by the maintenance plan record. What it chooses not to do is stated by the maintenance plan record. Why it should work is stated by the maintenance plan record and the work order record. Whether it works is seen from maintenance performance, which activity 10.3.2.7 computes. It is settled, and changed, only by the decision rights record. It starts when an asset is registered, a period starts or the maintenance forecast changes. It reads the fixed asset and work order records. It is held to the decision rights record. The assets agent performs it. It writes the maintenance plan record."
export const e10_3_1_1: Element = {
  id: "10.3.1.1", level: 4, parent: E10_3_1,
  pcf_id: 19240,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("choose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: MaintenancePlan, words: "keeping each kind of asset fit" }, {
    end: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    approach: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    gives_up: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: MaintenancePlan }, { record: WorkOrder }], TEMPLATE_DRAFT),
    progress: proposed({ computed: MaintenancePerformanceComputation, from: E10_3_2_7 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MaintenancePlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: WorkOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10967, name: "Analyze assets and predict maintenance requirements"
// APQC PCF 8.0, element 10967, definition: "Evaluating assets in order to project future requirements for maintenance. Evaluate the present working condition of assets. Determine the future maintenance requirements of assets."
// Ours, printed from the slots below, name: "Work out the forecast of maintenance work on each asset"
// Ours, printed from the slots below, definition: "Work out the forecast of maintenance work on each asset, so that the business prepares for the maintenance work on each asset it is likely to see, and learns how far off it was. What is expected is stated by maintenance forecast, which activity 10.3.1.2 computes. The period it is for is stated by the maintenance plan record. It is worked out from the fixed asset record, the work order record and the maintenance plan record. What it takes for granted is stated by nothing, because no record says what the forecast takes for granted. The certainty is stated by nothing, because no record says how sure the forecast is. How far off it turned out is seen from the work order record. It starts when the maintenance plan record is written. It reads the fixed asset, work order and maintenance plan records. It is held to the decision rights record. The assets agent performs it. It computes maintenance forecast."
export const e10_3_1_2: Element = {
  id: "10.3.1.2", level: 4, parent: E10_3_1,
  pcf_id: 10967,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ForecastTemplate, { of: MaintenancePlan, words: "maintenance work on each asset" }, {
    figure: proposed({ computed: MaintenanceForecastComputation, from: E10_3_1_2 }, TEMPLATE_DRAFT),
    horizon: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    basis: proposed([{ record: FixedAsset }, { record: WorkOrder }, { record: MaintenancePlan }], TEMPLATE_DRAFT),
    assumes: proposed({ none: "no record says what the forecast takes for granted" }, TEMPLATE_DRAFT),
    sure: proposed({ none: "no record says how sure the forecast is" }, TEMPLATE_DRAFT),
    error: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MaintenanceForecast, type: "computed", place: "inside", by: MaintenanceForecastComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: WorkOrder, place: "inside" },
    { record: MaintenancePlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19241, name: "Specify maintenance policies"
// APQC PCF 8.0, element 19241, definition: "Communicating policies in regards to asset maintenance. Provide a clear set of procedures and policies that outline what will be involved in the maintenance process."
// Ours, printed from the slots below, name: "Set the policy on servicing each kind of asset, how often and by whom"
// Ours, printed from the slots below, definition: "Set the policy on servicing each kind of asset, how often and by whom, so that every case of servicing each kind of asset, how often and by whom is decided the same way, without asking each time. The rules are stated by the maintenance plan record. Whom and what they bind is stated by the maintenance plan record and the lease record. The figures it fixes are stated by the maintenance plan record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from maintenance performance, which activity 10.3.2.7 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by the maintenance plan record. It starts when an asset is registered, a period starts or the maintenance forecast changes. It reads the maintenance plan and lease records. It is held to the decision rights record. The assets agent performs it. It writes the maintenance plan record."
export const e10_3_1_3: Element = {
  id: "10.3.1.3", level: 4, parent: E10_3_1,
  pcf_id: 19241,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: MaintenancePlan, words: "servicing each kind of asset, how often and by whom" }, {
    rules: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    binds: proposed([{ record: MaintenancePlan }, { record: Lease }], TEMPLATE_DRAFT),
    limits: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: MaintenancePerformanceComputation, from: E10_3_2_7 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MaintenancePlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MaintenancePlan, place: "inside" },
    { record: Lease, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10968, name: "Integrate preventive maintenance into operations schedule"
// APQC PCF 8.0, element 10968, definition: "Devising a methodology and procedure for assimilating the works of planned maintenance into the schedule scheme for the processing of finished products that utilizes the same machinery."
// Ours, printed from the slots below, name: "Set the schedule for planned servicing, fitted around the daily work"
// Ours, printed from the slots below, definition: "Set the schedule for planned servicing, fitted around the daily work, so that everyone and everything planned servicing, fitted around the daily work needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the maintenance plan record. When each item starts and ends is stated by the maintenance plan record. Who and what each item needs is stated by the maintenance plan record. What must come before what is stated by maintenance forecast, which activity 10.3.1.2 computes. What gives way when two collide is stated by nothing, because no record says which gives way when servicing and daily work need the same machine. An item is moved only by the decision rights record. It starts when the maintenance forecast record is written. It reads the maintenance plan and maintenance forecast records. It is held to the decision rights record. The assets agent performs it. It writes the maintenance plan record."
export const e10_3_1_4: Element = {
  id: "10.3.1.4", level: 4, parent: E10_3_1,
  pcf_id: 10968,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.69), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: MaintenancePlan, words: "planned servicing, fitted around the daily work" }, {
    items: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    times: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    uses: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    order: proposed({ computed: MaintenanceForecastComputation, from: E10_3_1_2 }, TEMPLATE_DRAFT),
    clash: proposed({ none: "no record says which gives way when servicing and daily work need the same machine" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MaintenancePlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MaintenancePlan, place: "inside" },
    { record: MaintenanceForecast, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19242, name: "Identify work management tasks & priorities"
// APQC PCF 8.0, element 19242, definition: "Identifying the steps needed for asset maintenance. List out the those tasks that are involved in completing this process. Prioritize the tasks that are created."
// Ours, printed from the slots below, name: "Set the classification of urgent and less urgent maintenance tasks"
// Ours, printed from the slots below, definition: "Set the classification of urgent and less urgent maintenance tasks, so that two people put the same urgent and less urgent maintenance tasks in the same group. The groups are stated by the work order record. Which group is part of which is stated by the work order record. What puts a thing in a group is stated by the maintenance plan record and maintenance forecast, which activity 10.3.1.2 computes. Who relies on it is stated by the work order record. It is changed only by the decision rights record. It starts when the maintenance forecast record is written. It reads the maintenance plan, maintenance forecast, fixed asset, work order and budget records. It is held to the decision rights record. The assets agent performs it. It writes the maintenance plan record. It raises a request to replace instead of repair."
export const e10_3_1_5: Element = {
  id: "10.3.1.5", level: 4, parent: E10_3_1,
  pcf_id: 19242,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ClassificationTemplate, { of: WorkOrder, words: "urgent and less urgent maintenance tasks" }, {
    groups: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    order: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    test: proposed([{ record: MaintenancePlan }, { computed: MaintenanceForecastComputation, from: E10_3_1_2 }], TEMPLATE_DRAFT),
    used_by: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: MaintenancePlan, type: "stored", place: "inside" },
    { record: ReplaceInsteadOfRepairRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MaintenancePlan, place: "inside" },
    { record: MaintenanceForecast, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: WorkOrder, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E10_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19243, name: "Conduct resource planning"
// APQC PCF 8.0, element 19243, definition: "Analyzing workload needs in relation to asset maintenance and plan resources around those needs."
// Ours, printed from the slots below, name: "Plan the resources for the maintenance tasks ahead"
// Ours, printed from the slots below, definition: "Plan the resources for the maintenance tasks ahead, so that the work of the maintenance tasks ahead is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by the maintenance plan record. What is there is stated by the fixed asset record and the inventory item record. When it is needed is stated by the maintenance plan record. Where it comes from is stated by the supplier record. What it costs is stated by the budget record. What happens when there is not enough is stated by nothing, because no record says what gives way when a spare part or a repairer is missing. It starts when an asset is registered, a period starts or the maintenance forecast changes. It reads the maintenance plan, fixed asset and supplier records. It is held to the decision rights record. The assets agent performs it. It writes the maintenance plan record."
export const e10_3_1_6: Element = {
  id: "10.3.1.6", level: 4, parent: E10_3_1,
  pcf_id: 19243,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("plan", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ResourceTemplate, { of: MaintenancePlan, words: "the maintenance tasks ahead" }, {
    what: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    have: proposed([{ record: FixedAsset }, { record: InventoryItem }], TEMPLATE_DRAFT),
    when: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    from: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    short: proposed({ none: "no record says what gives way when a spare part or a repairer is missing" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MaintenancePlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MaintenancePlan, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19244, name: "Create work plans"
// APQC PCF 8.0, element 19244, definition: "Creating procedures on how to maintain assets."
// Ours, printed from the slots below, name: "Write the process for each maintenance task"
// Ours, printed from the slots below, definition: "Write the process for each maintenance task, so that each maintenance task comes out the same way each time, whoever does the work. What starts it is stated by the maintenance plan record. What it takes in is stated by the maintenance plan record. The steps are stated by the maintenance plan record. The rules it is held to are stated by the maintenance plan record. What comes out is stated by the work order record. Whether it goes right is seen from the work order record. Who answers for it is stated by the maintenance plan record. It starts when an asset is registered, a period starts or the maintenance forecast changes. It reads the maintenance plan record. It is held to the decision rights record. The assets agent performs it. It writes the maintenance plan record."
export const e10_3_1_7: Element = {
  id: "10.3.1.7", level: 4, parent: E10_3_1,
  pcf_id: 19244,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: MaintenancePlan, words: "each maintenance task" }, {
    start: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    uses: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    steps: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    rules: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    result: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    watched: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    owner: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MaintenancePlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: MaintenancePlan, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
