import { BUSINESS } from "../../../../core/element-id.ts";
import { E10_1_4, E10_3, E10_3_1_2, E10_3_2, E10_3_2_7, E10_3_3 } from "../../handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { PlanTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { AssetsAgent, MaintenanceForecast, MaintenanceForecastComputation, MaintenancePerformanceComputation, PeriodStarted, ReplaceInsteadOfRepairRequest } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Lease } from "../../../../records/types/lease.record.ts";
import { MaintenancePlan } from "../../../../records/types/maintenance-plan.record.ts";
import { MaintenanceProcedure } from "../../../../records/types/maintenance-procedure.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { WorkOrder } from "../../../../records/types/work-order.record.ts";

const AssetRegistered = owed("asset-registered", "trigger", "an event with no module yet", "an asset is registered");
const MaintenanceForecastChanged = owed("maintenance-forecast-changed", "trigger", "an event with no module yet", "the maintenance forecast changes");

// APQC PCF 8.0, element 19239, name: "Plan asset maintenance"
// APQC PCF 8.0, element 19239, definition: "Ensuring that necessary resources are available and tasks are prioritized accordingly through planning. Provide strategies and policies that identify tasks that need to be completed, and the resources necessary to fulfill those tasks."
// Ours, printed from the slots below, name: "Make the plan for keeping every asset fit to use"
// Ours, printed from the slots below, definition: "Make the plan for keeping every asset fit to use, so that those who work on keeping every asset fit to use reach one result by a date, and each knows their part. The result it is meant to reach is stated by the maintenance plan record. The work that gets there is stated by the maintenance plan record. Who does each part is stated by the maintenance plan record. By when each part is done is stated by the maintenance plan record. The money and hours it may use are stated by the budget record. What it takes for granted is stated by maintenance forecast, which activity 10.3.1.2 computes. Whether it is on course is seen from maintenance performance, which activity 10.3.2.7 computes. It is approved only by the decision rights record. It starts when an asset is registered, a period starts or the maintenance forecast changes. It reads the fixed asset, work order, lease, supplier and budget records. It is held to the decision rights record. The assets agent performs it. It writes the maintenance plan and maintenance procedure records. It raises a request to replace instead of repair. It computes maintenance forecast."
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
    { record: MaintenanceProcedure, type: "stored", place: "inside" },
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
