import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FloorWorker, ProductionPerformance, ProductionPerformanceComputation } from "../../../../shared/owed.ts";
import { E4_3_2, E4_3_2_6 } from "../../../handles.ts";
import { BillOfMaterials } from "../../../../../records/types/bill-of-materials.record.ts";
import { CorrectiveAction } from "../../../../../records/types/corrective-action.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ProductionOrder } from "../../../../../records/types/production-order.record.ts";
import { ProductionStrategy } from "../../../../../records/types/production-strategy.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 10314, name: "Assess production performance"
// APQC PCF 8.0, element 10314, definition: "Analyzing and benchmarking the production process to judge its effectiveness and efficiency. Create production metrics to numerically calculate the performance of the production process."
// Ours, printed from the slots below, name: "Assess the performance of production over a period"
// Ours, printed from the slots below, definition: "Assess the performance of production over a period, so that where production over a period falls short is seen while there is still time to act. What was expected is stated by the production strategy record and the bill of materials record. What happened is stated by the production order record. How far apart the two are is production performance, which activity 4.3.2.6 computes. Why they differ is stated by the work order record and the corrective action record. What is done about it is stated by the production strategy record. It starts when the production order record is written. It reads the production order record. It is held to the function switch record. The floor worker performs it. It computes production performance."
export const e4_3_2_6: Element = {
  id: "4.3.2.6", level: 4, parent: E4_3_2,
  pcf_id: 10314,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: Product, words: "production over a period" }, {
    expected: proposed([{ record: ProductionStrategy }, { record: BillOfMaterials }], TEMPLATE_DRAFT),
    happened: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    gap: proposed({ computed: ProductionPerformanceComputation, from: E4_3_2_6 }, TEMPLATE_DRAFT),
    causes: proposed([{ record: WorkOrder }, { record: CorrectiveAction }], TEMPLATE_DRAFT),
    answer: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductionPerformance, type: "computed", place: "inside", by: ProductionPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ProductionOrder, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FloorWorker, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to judge its effectiveness and efficiency", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
