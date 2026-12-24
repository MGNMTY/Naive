import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { FloorWorker, ProductionPerformance, ProductionPerformanceComputation } from "../../../../../shared/owed.ts";
import { E4_3_2_5, E4_3_2_5_3 } from "../../../../handles.ts";
import { BillOfMaterials } from "../../../../../../records/types/bill-of-materials.record.ts";
import { FixedAsset } from "../../../../../../records/types/fixed-asset.record.ts";
import { ProductionOrder } from "../../../../../../records/types/production-order.record.ts";

// APQC PCF 8.0, element 19569, name: "Perform real-time optimization"
// APQC PCF 8.0, element 19569, definition: "Helping organizations increase performance and efficiency, real-time optimization is a category of closed-loop process control that aims at optimizing process performance in real time for systems. It is normally built upon model-based optimization systems and is usually large scale. Real- time optimization automatically detects errors, and can modify and eliminate both random and non-random errors, as well as analyze and monitor all systems involved."
// Ours, printed from the slots below, name: "Tune the performance of a production line that could run faster or waste less"
// Ours, printed from the slots below, definition: "Tune the performance of a production line that could run faster or waste less, so that where a production line that could run faster or waste less falls short is seen while there is still time to act. What was expected is stated by the bill of materials record. What happened is stated by the production order record. How far apart the two are is production performance, which task 4.3.2.5.3 computes. Why they differ is stated by nothing, because no record says what slowed the line or wasted material. What is done about it is stated by nothing, because the design works out the figure and records no change made to the running line. It starts when the production order record is written. It reads the production order and fixed asset records. It is held to the function switch record. The floor worker performs it. It computes production performance."
export const e4_3_2_5_3: Element = {
  id: "4.3.2.5.3", level: 5, parent: E4_3_2_5,
  pcf_id: 19569,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("tune", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: FixedAsset, words: "a production line that could run faster or waste less" }, {
    expected: proposed({ record: BillOfMaterials }, TEMPLATE_DRAFT),
    happened: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    gap: proposed({ computed: ProductionPerformanceComputation, from: E4_3_2_5_3 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says what slowed the line or wasted material" }, TEMPLATE_DRAFT),
    answer: proposed({ none: "the design works out the figure and records no change made to the running line" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductionPerformance, type: "computed", place: "inside", by: ProductionPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductionOrder, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FloorWorker, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
