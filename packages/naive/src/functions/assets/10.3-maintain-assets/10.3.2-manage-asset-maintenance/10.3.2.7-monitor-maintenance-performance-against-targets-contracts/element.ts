import { E10_3_2, E10_3_2_7 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent, MaintenancePerformance, MaintenancePerformanceComputation, SupplierContract } from "../../../../shared/owed.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { MaintenancePlan } from "../../../../../records/types/maintenance-plan.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 19252, name: "Monitor maintenance performance against targets/contracts"
// APQC PCF 8.0, element 19252, definition: "Following set performance targets, monitor and gage the success of the organization in meeting those targets."
// Ours, printed from the slots below, name: "Monitor the performance of maintenance done by the team and by suppliers"
// Ours, printed from the slots below, definition: "Monitor the performance of maintenance done by the team and by suppliers, so that where maintenance done by the team and by suppliers falls short is seen while there is still time to act. What was expected is stated by the maintenance plan record and the supplier contract record. What happened is stated by the work order record. How far apart the two are is maintenance performance, which activity 10.3.2.7 computes. Why they differ is stated by the work order record. What is done about it is stated by nothing, because no request or decision follows when a target is missed. It starts when the work order record is written or the maintenance plan record is written. It reads the work order, maintenance plan, supplier contract, metric, metric reading and contract records. It is held to the decision rights record and the rule that only a person sets a target. The assets agent performs it. It writes the request record. It computes maintenance performance."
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
  outputs: proposed([
    { record: MaintenancePerformance, type: "computed", place: "inside", by: MaintenancePerformanceComputation },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WorkOrder, place: "inside" },
    { record: MaintenancePlan, place: "inside" },
    { record: SupplierContract, place: "inside" },
    { record: Metric, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: Contract, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
