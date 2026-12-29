import { BUSINESS } from "../../../../core/element-id.ts";
import { E10, E10_3, E10_3_2_7 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { AssetFaultReported, AssetsAgent, LicensedWorkOnlyByALicensedSupplierControl, MaintenancePerformanceComputation, RepairSpendDecision } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { AssetCondition } from "../../../../records/types/asset-condition.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { MaintenancePlan } from "../../../../records/types/maintenance-plan.record.ts";
import { WorkOrder } from "../../../../records/types/work-order.record.ts";

const WorkOrderScheduled = owed("work-order-scheduled", "trigger", "an event with no module yet", "a work order is scheduled");

// APQC PCF 8.0, element 19253, name: "Perform asset maintenance"
// APQC PCF 8.0, element 19253, definition: "Engaging in all aspects of asset maintenance. Ensure that all assets are functioning properly and to all specified codes and regulations where applicable. Maintenance includes all preventative, routine, and corrective activates."
// Ours, printed from the slots below, name: "Carry out the process for servicing and repairing an asset"
// Ours, printed from the slots below, definition: "Carry out the process for servicing and repairing an asset, so that servicing and repairing an asset comes out the same way each time, whoever does the work. What starts it is stated by the work order record. What it takes in is stated by the work order record and the fixed asset record. The steps are stated by the maintenance plan record. The rules it is held to are stated by the decision rights record and the maintenance plan record. What comes out is stated by the work order record. Whether it goes right is seen from maintenance performance, which activity 10.3.2.7 computes. Who answers for it is stated by the maintenance plan record. It starts when a work order is scheduled or a fault is reported. It reads the work order, maintenance plan and fixed asset records. It is held to the decision rights record and the rule that only a licensed supplier does licensed work. The assets agent performs it. It writes the work order and asset condition records. It records the repair spend decision."
export const e10_3_3: Element = {
  id: "10.3.3", level: 3, parent: E10_3,
  pcf_id: 19253,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: WorkOrder, words: "servicing and repairing an asset" }, {
    start: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    uses: proposed([{ record: WorkOrder }, { record: FixedAsset }], TEMPLATE_DRAFT),
    steps: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    rules: proposed([{ record: DecisionRights }, { record: MaintenancePlan }], TEMPLATE_DRAFT),
    result: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    watched: proposed({ computed: MaintenancePerformanceComputation, from: E10_3_2_7 }, TEMPLATE_DRAFT),
    owner: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: WorkOrder, type: "stored", place: "inside" },
    { record: RepairSpendDecision, type: "stored", place: "inside" },
    { record: AssetCondition, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: WorkOrder, place: "inside" },
    { record: MaintenancePlan, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: LicensedWorkOnlyByALicensedSupplierControl, source: E10 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: WorkOrderScheduled },
    { kind: "event", ref: AssetFaultReported },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
