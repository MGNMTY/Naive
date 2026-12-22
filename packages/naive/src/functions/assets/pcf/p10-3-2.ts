// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E10, E10_3, E10_3_1_2, E10_3_2, E10_3_2_5, E10_3_2_7 } from "./handles.ts";
import { E13_7_3 } from "../../capabilities/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, ControlTemplate, GoalTemplate, InformationTemplate, PerformanceTemplate, ProcessTemplate, ResourceTemplate, ScheduleTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { MaintenancePlan } from "../../../records/types/maintenance-plan.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { WorkOrder } from "../../../records/types/work-order.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const MaintenanceForecastComputation = owed("maintenance-forecast", "computation", "a computation with no module yet");
const MaintenancePerformanceComputation = owed("maintenance-performance", "computation", "a computation with no module yet");
const OnlyAPersonSetsATargetControl = owed("only-a-person-sets-a-target", "control", "a rule the function views name, with no module yet", "rule that only a person sets a target");
const MaintenancePerformance = owed("maintenance-performance", "record-type", "a derived record type with no module yet");
const SupplierContract = owed("supplier-contract", "record-type", "the function views name it; its schema is not built");
const ReportHazardRequest = owed("report-hazard", "request", "a request kind with no module yet", "report hazard");
const AssetsAgent = owed("assets-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const MaintenanceJobDue = owed("maintenance-job-due", "trigger", "a schedule with no module yet", "the maintenance schedule brings a job due");
const WorkOrderFinished = owed("work-order-finished", "trigger", "an event with no module yet", "a work order finishes");

// APQC PCF 8.0, element 19245, name: "Manage asset maintenance"
// APQC PCF 8.0, element 19245, definition: "Ensuring that asset maintenance is conducted in a timely manner and successfully. Schedule work with the required resources with an eye on quality control and safety. Verify that contracted maintenance meets performance targets."
// Ours, printed from the slots below, name: "Manage the process for getting each maintenance job booked, checked and recorded"
// Ours, printed from the slots below, definition: "Manage the process for getting each maintenance job booked, checked and recorded, so that getting each maintenance job booked, checked and recorded comes out the same way each time, whoever does the work. What starts it is stated by the maintenance plan record. What it takes in is stated by the fixed asset record, the supplier record, the supplier contract record and the people record. The steps are stated by nothing, because each task has its own work plan, and no record writes down the steps that all jobs share. The rules it is held to are stated by the decision rights record and the maintenance plan record. What comes out is stated by the work order record and the fixed asset record. Whether it goes right is seen from maintenance performance, which activity 10.3.2.7 computes. Who answers for it is stated by the maintenance plan record. It starts when the maintenance schedule brings a job due or a work order finishes. It reads the maintenance plan, fixed asset, supplier, supplier contract, people and risk records. It is held to the decision rights record and the rule that only a person sets a target. The assets agent performs it. It writes the work order, fixed asset and maintenance plan records. It raises a report hazard request. It computes maintenance performance."
export const e10_3_2: Element = {
  id: "10.3.2", level: 3, parent: E10_3,
  pcf_id: 19245,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: WorkOrder, words: "getting each maintenance job booked, checked and recorded" }, {
    start: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    uses: proposed([{ record: FixedAsset }, { record: Supplier }, { record: SupplierContract }, { record: People }], TEMPLATE_DRAFT),
    steps: proposed({ none: "each task has its own work plan, and no record writes down the steps that all jobs share" }, TEMPLATE_DRAFT),
    rules: proposed([{ record: DecisionRights }, { record: MaintenancePlan }], TEMPLATE_DRAFT),
    result: proposed([{ record: WorkOrder }, { record: FixedAsset }], TEMPLATE_DRAFT),
    watched: proposed({ computed: MaintenancePerformanceComputation, from: E10_3_2_7 }, TEMPLATE_DRAFT),
    owner: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: WorkOrder, type: "stored", place: "inside" },
    { record: FixedAsset, type: "stored", place: "inside" },
    { record: MaintenancePlan, type: "stored", place: "inside" },
    { record: MaintenancePerformance, type: "computed", place: "inside", by: MaintenancePerformanceComputation },
    { record: ReportHazardRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: MaintenancePlan, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: SupplierContract, place: "inside" },
    { record: People, place: "inside" },
    { record: Risk, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: OnlyAPersonSetsATargetControl, source: E10 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: MaintenanceJobDue },
    { kind: "event", ref: WorkOrderFinished },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_7_3,"kind":"input"}], PAIRWISE_ARROWS, 0.98),
};

// APQC PCF 8.0, element 19246, name: "Schedule maintenance work"
// APQC PCF 8.0, element 19246, definition: "Defining a timetable for which to execute the maintenance of the asset."
// Ours, printed from the slots below, name: "Set the schedule for each maintenance job that is due"
// Ours, printed from the slots below, definition: "Set the schedule for each maintenance job that is due, so that everyone and everything each maintenance job that is due needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the work order record. When each item starts and ends is stated by the work order record. Who and what each item needs is stated by the work order record. What must come before what is stated by the work order record and the maintenance plan record. What gives way when two collide is stated by the work order record. An item is moved only by the decision rights record. It starts when the maintenance schedule brings a job due. It reads the maintenance plan and fixed asset records. It is held to the decision rights record and the rule that only a person sets a target. The assets agent performs it. It writes the work order record."
export const e10_3_2_1: Element = {
  id: "10.3.2.1", level: 4, parent: E10_3_2,
  pcf_id: 19246,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: WorkOrder, words: "each maintenance job that is due" }, {
    items: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    times: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    uses: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    order: proposed([{ record: WorkOrder }, { record: MaintenancePlan }], TEMPLATE_DRAFT),
    clash: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MaintenancePlan, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "schedule", ref: MaintenanceJobDue }], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19247, name: "Obtain required resources"
// APQC PCF 8.0, element 19247, definition: "Gathering resources needed to complete all maintenance work. Verify that all resources have the proper training and skills to perform the work."
// Ours, printed from the slots below, name: "Obtain the resources for a maintenance job that has a date"
// Ours, printed from the slots below, definition: "Obtain the resources for a maintenance job that has a date, so that the work of a maintenance job that has a date is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by the work order record. What is there is stated by the fixed asset record, the supplier contract record and the people record. When it is needed is stated by the work order record. Where it comes from is stated by the supplier record and the people record. What it costs is stated by the work order record. What happens when there is not enough is stated by nothing, because no record says what gives way when nobody can do the job on its date. It starts when the maintenance schedule brings a job due or a work order finishes. It reads the work order, fixed asset, supplier, supplier contract and people records. It is held to the decision rights record. The assets agent performs it. It writes the work order record."
export const e10_3_2_2: Element = {
  id: "10.3.2.2", level: 4, parent: E10_3_2,
  pcf_id: 19247,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("obtain", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ResourceTemplate, { of: WorkOrder, words: "a maintenance job that has a date" }, {
    what: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    have: proposed([{ record: FixedAsset }, { record: SupplierContract }, { record: People }], TEMPLATE_DRAFT),
    when: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    from: proposed([{ record: Supplier }, { record: People }], TEMPLATE_DRAFT),
    cost: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    short: proposed({ none: "no record says what gives way when nobody can do the job on its date" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WorkOrder, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: SupplierContract, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E10_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to complete all maintenance work", DEFINITION_CUE, 0.95, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19248, name: "Undertake quality control"
// APQC PCF 8.0, element 19248, definition: "Implementing a checks and balances system to verify that the maintenance was performed correctly. Rework when errors are found."
// Ours, printed from the slots below, name: "Carry out the assessment of a finished maintenance job"
// Ours, printed from the slots below, definition: "Carry out the assessment of a finished maintenance job, so that whether a finished maintenance job is good enough is known from evidence, and something is done about it. What is looked at is stated by the work order record. It is held against the maintenance plan record. The evidence is stated by the work order record. What was found is stated by the work order record. Who judges is stated by nothing, because a work order names who did the job, and not who checked it. What is done about it is stated by the work order record. It starts when the maintenance schedule brings a job due or a work order finishes. It reads the work order and maintenance plan records. It is held to the decision rights record and the rule that only a person sets a target. The assets agent performs it. It writes the work order record."
export const e10_3_2_3: Element = {
  id: "10.3.2.3", level: 4, parent: E10_3_2,
  pcf_id: 19248,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: WorkOrder, words: "a finished maintenance job" }, {
    of: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    against: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    evidence: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    found: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    by: proposed({ none: "a work order names who did the job, and not who checked it" }, TEMPLATE_DRAFT),
    next: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WorkOrder, place: "inside" },
    { record: MaintenancePlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to verify", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19249, name: "Update work and asset records"
// APQC PCF 8.0, element 19249, definition: "Modifying existing maintenance records to include all new work that has been performed, what assets were serviced, and any issues that might have arisen."
// Ours, printed from the slots below, name: "Update the information about an asset after work was done on it"
// Ours, printed from the slots below, definition: "Update the information about an asset after work was done on it, so that anyone who may see it can rely on what is on record about an asset after work was done on it. What it says is stated by the fixed asset record. Where it comes from is stated by the work order record. What it is used for is stated by maintenance forecast, which activity 10.3.1.2 computes. That it is right is shown by the work order record. Who may see and change it is stated by the decision rights record. How long it is kept is stated by nothing, because no record says how long an asset's history is kept. It starts when a work order finishes. It reads the work order and fixed asset records. It is held to the decision rights record and the rule that only a person sets a target. The assets agent performs it. It writes the fixed asset record."
export const e10_3_2_4: Element = {
  id: "10.3.2.4", level: 4, parent: E10_3_2,
  pcf_id: 19249,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("update", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InformationTemplate, { of: FixedAsset, words: "an asset after work was done on it" }, {
    holds: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
    source: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    used_for: proposed({ computed: MaintenanceForecastComputation, from: E10_3_1_2 }, TEMPLATE_DRAFT),
    correct: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    access: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long an asset's history is kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FixedAsset, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WorkOrder, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "event", ref: WorkOrderFinished }], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19250, name: "Manage maintenance work safety"
// APQC PCF 8.0, element 19250, definition: "Assuring that all safety laws and regulations are being implemented and followed. Align practices with regulatory bureaus such as OSHA, EHS, and ISO."
// Ours, printed from the slots below, name: "Keep the controls on safety during maintenance work"
// Ours, printed from the slots below, definition: "Keep the controls on safety during maintenance work, so that a mistake or a fraud in safety during maintenance work is stopped, or seen soon after. The risk it holds down is stated by the risk record. What it checks or limits is stated by the work order record. It is performed by nothing, because no record names who checks that a job is safe to start. When it runs is stated by nothing, because no record says when in a job its safety is checked. That it ran is shown by the work order record. What follows when it fails is stated by a report hazard request that activity 10.3.2.5 raises. It starts when the maintenance schedule brings a job due or a work order finishes. It reads the work order and risk records. It is held to the decision rights record and the rule that only a person sets a target. The assets agent performs it. It writes the work order record. It raises a report hazard request."
export const e10_3_2_5: Element = {
  id: "10.3.2.5", level: 4, parent: E10_3_2,
  pcf_id: 19250,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: Risk, words: "safety during maintenance work" }, {
    risk: proposed({ record: Risk }, TEMPLATE_DRAFT),
    check: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    by: proposed({ none: "no record names who checks that a job is safe to start" }, TEMPLATE_DRAFT),
    when: proposed({ none: "no record says when in a job its safety is checked" }, TEMPLATE_DRAFT),
    evidence: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    failed: proposed({ request: ReportHazardRequest, raised_by: E10_3_2_5 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: WorkOrder, type: "stored", place: "inside" },
    { record: ReportHazardRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WorkOrder, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19251, name: "Define maintenance performance targets"
// APQC PCF 8.0, element 19251, definition: "Outlining what should be achieved through predictive indicators with regard to performing maintenance. This could include the length of time it takes to perform routine maintenance or how often unplanned maintenance feasibly occur."
// Ours, printed from the slots below, name: "Set each goal for the upkeep of assets"
// Ours, printed from the slots below, definition: "Set each goal for the upkeep of assets, so that everyone working on the upkeep of assets can tell what is meant to become true, and whether it has. What is true once it is met is stated by the maintenance plan record. The figure that shows it is stated by the maintenance plan record. The date it is meant for is stated by the maintenance plan record. Who answers for it is stated by the maintenance plan record. The larger goal it serves is stated by nothing, because a maintenance target names no larger goal. It is set, and changed, only by the decision rights record. It starts when the maintenance schedule brings a job due or a work order finishes. It reads the maintenance plan and maintenance performance records. It is held to the rule that only a person sets a target. The founder performs it. It writes the maintenance plan record."
export const e10_3_2_6: Element = {
  id: "10.3.2.6", level: 4, parent: E10_3_2,
  pcf_id: 19251,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: MaintenancePlan, words: "the upkeep of assets" }, {
    true_when: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    measure: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    due: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    owner: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    serves: proposed({ none: "a maintenance target names no larger goal" }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MaintenancePlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MaintenancePlan, place: "inside" },
    { record: MaintenancePerformance, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: OnlyAPersonSetsATargetControl, source: E10_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19252, name: "Monitor maintenance performance against targets/contracts"
// APQC PCF 8.0, element 19252, definition: "Following set performance targets, monitor and gage the success of the organization in meeting those targets."
// Ours, printed from the slots below, name: "Monitor the performance of maintenance done by the team and by suppliers"
// Ours, printed from the slots below, definition: "Monitor the performance of maintenance done by the team and by suppliers, so that where maintenance done by the team and by suppliers falls short is seen while there is still time to act. What was expected is stated by the maintenance plan record and the supplier contract record. What happened is stated by the work order record. How far apart the two are is maintenance performance, which activity 10.3.2.7 computes. Why they differ is stated by the work order record. What is done about it is stated by nothing, because no request or decision follows when a target is missed. It starts when the work order record is written or the maintenance plan record is written. It reads the work order, maintenance plan and supplier contract records. It is held to the decision rights record and the rule that only a person sets a target. The assets agent performs it. It computes maintenance performance."
export const e10_3_2_7: Element = {
  id: "10.3.2.7", level: 4, parent: E10_3_2,
  pcf_id: 19252,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: WorkOrder, words: "maintenance done by the team and by suppliers" }, {
    expected: proposed([{ record: MaintenancePlan }, { record: SupplierContract }], TEMPLATE_DRAFT),
    happened: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    gap: proposed({ computed: MaintenancePerformanceComputation, from: E10_3_2_7 }, TEMPLATE_DRAFT),
    causes: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    answer: proposed({ none: "no request or decision follows when a target is missed" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MaintenancePerformance, type: "computed", place: "inside", by: MaintenancePerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WorkOrder, place: "inside" },
    { record: MaintenancePlan, place: "inside" },
    { record: SupplierContract, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
