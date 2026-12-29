import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FloorWorker, MaintenanceRequest, ProductionPerformance, ProductionPerformanceComputation } from "../../../../shared/owed.ts";
import { E4_3_2, E4_3_2_3, E4_3_2_5 } from "../../../handles.ts";
import { BillOfMaterials } from "../../../../../records/types/bill-of-materials.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { PlantAlarm } from "../../../../../records/types/plant-alarm.record.ts";
import { ProductionOrder } from "../../../../../records/types/production-order.record.ts";
import { QualityStandard } from "../../../../../records/types/quality-standard.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 19566, name: "Monitor and optimize production process"
// APQC PCF 8.0, element 19566, definition: "Integrating different resources in the production process: material, personnel, equipment, robotics, etc. Includes automating and controlling the plant, performing advanced process control and real-time optimization. This activity also includes managing plant alarms and alerts."
// Ours, printed from the slots below, name: "Watch and improve the performance of each batch while it is being made"
// Ours, printed from the slots below, definition: "Watch and improve the performance of each batch while it is being made, so that where each batch while it is being made falls short is seen while there is still time to act. What was expected is stated by the bill of materials record and the quality standard record. What happened is stated by the production order record. How far apart the two are is production performance, which activity 4.3.2.5 computes. Why they differ is stated by the work order record. What is done about it is stated by a maintenance request that activity 4.3.2.3 raises. It starts when the production order record is written. It reads the production order, fixed asset and quality standard records. It is held to the function switch record. The floor worker performs it. It writes the plant alarm record. It computes production performance."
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
  outputs: [{ record: PlantAlarm, type: "stored", place: "inside" }, { record: ProductionPerformance, type: "computed", place: "inside", by: ProductionPerformanceComputation }],
  output_types: proposed(["computed", "stored"], CONTRACT_CHOICE),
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
