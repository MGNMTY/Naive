import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { FloorWorker, ProductionPerformance, ProductionPerformanceComputation } from "../../../../../shared/owed.ts";
import { E4_3_2_5, E4_3_2_5_2 } from "../../../../handles.ts";
import { Process } from "../../../../../../records/types/process.record.ts";
import { ProductionOrder } from "../../../../../../records/types/production-order.record.ts";
import { QualityStandard } from "../../../../../../records/types/quality-standard.record.ts";

// APQC PCF 8.0, element 19568, name: "Perform advanced process control"
// APQC PCF 8.0, element 19568, definition: "Including a broad range of techniques and technologies implemented within industrial process control systems that are routinely reviewed, audited, and improved, advanced process controls typically address particular performance or economic improvement opportunities. An advanced set of process control measures can be used to reduce variation and identify primary improvement options. Results of analysis are fed back into process design for incorporation into production."
// Ours, printed from the slots below, name: "Steady the performance of a production step that starts to vary"
// Ours, printed from the slots below, definition: "Steady the performance of a production step that starts to vary, so that where a production step that starts to vary falls short is seen while there is still time to act. What was expected is stated by the quality standard record. What happened is stated by the production order record. How far apart the two are is production performance, which task 4.3.2.5.2 computes. Why they differ is stated by nothing, because no record says why a step varied from one unit to the next. What is done about it is stated by the process record. It starts when the production order record is written. It reads the production order and quality standard records. It is held to the function switch record. The floor worker performs it. It computes production performance."
export const e4_3_2_5_2: Element = {
  id: "4.3.2.5.2", level: 5, parent: E4_3_2_5,
  pcf_id: 19568,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("steady", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: ProductionOrder, words: "a production step that starts to vary" }, {
    expected: proposed({ record: QualityStandard }, TEMPLATE_DRAFT),
    happened: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    gap: proposed({ computed: ProductionPerformanceComputation, from: E4_3_2_5_2 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why a step varied from one unit to the next" }, TEMPLATE_DRAFT),
    answer: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductionPerformance, type: "computed", place: "inside", by: ProductionPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductionOrder, place: "inside" },
    { record: QualityStandard, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FloorWorker, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to reduce variation and identify primary improvement options", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
