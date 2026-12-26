import { E10_3_2_7, E10_3_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent, LicensedWorkOnlyByALicensedSupplierControl, MaintenancePerformanceComputation } from "../../../../shared/owed.ts";
import { AssetCondition } from "../../../../../records/types/asset-condition.record.ts";
import { MaintenancePlan } from "../../../../../records/types/maintenance-plan.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 10947, name: "Perform preventative asset maintenance"
// APQC PCF 8.0, element 10947, definition: "Performing prophylactic maintenance in an effort to avoid corrective or unplanned repairs."
// Ours, printed from the slots below, name: "Carry out the process for servicing an asset before it can fail"
// Ours, printed from the slots below, definition: "Carry out the process for servicing an asset before it can fail, so that servicing an asset before it can fail comes out the same way each time, whoever does the work. What starts it is stated by the work order record. What it takes in is stated by the work order record. The steps are stated by the maintenance plan record. The rules it is held to are stated by the maintenance plan record. What comes out is stated by the work order record. Whether it goes right is seen from maintenance performance, which activity 10.3.2.7 computes. Who answers for it is stated by the maintenance plan record. It starts when a work order is scheduled or a fault is reported. It reads the work order and maintenance plan records. It is held to the rule that only a licensed supplier does licensed work. The assets agent performs it. It writes the work order and asset condition records."
export const e10_3_3_1: Element = {
  id: "10.3.3.1", level: 4, parent: E10_3_3,
  pcf_id: 10947,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: WorkOrder, words: "servicing an asset before it can fail" }, {
    start: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    uses: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    steps: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    rules: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    result: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    watched: proposed({ computed: MaintenancePerformanceComputation, from: E10_3_2_7 }, TEMPLATE_DRAFT),
    owner: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: WorkOrder, type: "stored", place: "inside" },
    { record: AssetCondition, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WorkOrder, place: "inside" },
    { record: MaintenancePlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: LicensedWorkOnlyByALicensedSupplierControl, source: E10_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
