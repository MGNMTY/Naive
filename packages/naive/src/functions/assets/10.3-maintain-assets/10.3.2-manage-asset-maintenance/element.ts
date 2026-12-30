import { BUSINESS } from "../../../../core/element-id.ts";
import { E10, E10_3, E10_3_2_7 } from "../../handles.ts";
import { E13_7_3 } from "../../../capabilities/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { AssetsAgent, MaintenanceJobDue, MaintenancePerformance, MaintenancePerformanceComputation, OnlyAPersonSetsATargetControl, ReportHazardRequest, SupplierContract, WorkOrderFinished } from "../../../shared/owed.ts";
import { AssetBooking } from "../../../../records/types/asset-booking.record.ts";
import { Contract } from "../../../../records/types/contract.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { JobReadiness } from "../../../../records/types/job-readiness.record.ts";
import { MaintenancePlan } from "../../../../records/types/maintenance-plan.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { SafeWorkPermit } from "../../../../records/types/safe-work-permit.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { WorkOrder } from "../../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 19245, name: "Manage asset maintenance"
// APQC PCF 8.0, element 19245, definition: "Ensuring that asset maintenance is conducted in a timely manner and successfully. Schedule work with the required resources with an eye on quality control and safety. Verify that contracted maintenance meets performance targets."
// Ours, printed from the slots below, name: "Manage the process for getting each maintenance job booked, checked and recorded"
// Ours, printed from the slots below, definition: "Manage the process for getting each maintenance job booked, checked and recorded, so that getting each maintenance job booked, checked and recorded comes out the same way each time, whoever does the work. What starts it is stated by the maintenance plan record. What it takes in is stated by the fixed asset record, the supplier record, the supplier contract record and the people record. The steps are stated by nothing, because each task has its own work plan, and no record writes down the steps that all jobs share. The rules it is held to are stated by the decision rights record and the maintenance plan record. What comes out is stated by the work order record and the fixed asset record. Whether it goes right is seen from maintenance performance, which activity 10.3.2.7 computes. Who answers for it is stated by the maintenance plan record. It starts when the maintenance schedule brings a job due or a work order finishes. It reads the maintenance plan, fixed asset, supplier, supplier contract, people, risk, contract, metric and metric reading records. It is held to the decision rights record and the rule that only a person sets a target. The assets agent performs it. It writes the work order, fixed asset, maintenance plan, asset booking, job readiness, safe work permit and request records. It raises a report hazard request. It computes maintenance performance."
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
    { record: AssetBooking, type: "stored", place: "inside" },
    { record: JobReadiness, type: "stored", place: "inside" },
    { record: SafeWorkPermit, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: MaintenancePlan, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: SupplierContract, place: "inside" },
    { record: People, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Contract, place: "inside" },
    { record: Metric, place: "inside" },
    { record: MetricReading, place: "inside" },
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
