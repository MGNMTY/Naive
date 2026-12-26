import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FloorWorker, ProductionPerformanceComputation } from "../../../../shared/owed.ts";
import { E4_3_2, E4_3_2_5 } from "../../../handles.ts";
import { BillOfMaterials } from "../../../../../records/types/bill-of-materials.record.ts";
import { Lot } from "../../../../../records/types/lot.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { ProductionOrder } from "../../../../../records/types/production-order.record.ts";
import { QualityStandard } from "../../../../../records/types/quality-standard.record.ts";

// APQC PCF 8.0, element 10311, name: "Execute detailed line schedule"
// APQC PCF 8.0, element 10311, definition: "Creating and implementing the detailed line production schedule on the ground level."
// Ours, printed from the slots below, name: "Run the process for a batch on its production line"
// Ours, printed from the slots below, definition: "Run the process for a batch on its production line, so that a batch on its production line comes out the same way each time, whoever does the work. What starts it is stated by the production order record. What it takes in is stated by the bill of materials record and the lot record. The steps are stated by the process record. The rules it is held to are stated by the quality standard record. What comes out is stated by the production order record and the lot record. Whether it goes right is seen from production performance, which activity 4.3.2.5 computes. Who answers for it is stated by the production order record. It starts when a production order is released. It reads the production order, lot and bill of materials records. It is held to the function switch record. The floor worker performs it. It writes the production order and lot records."
export const e4_3_2_2: Element = {
  id: "4.3.2.2", level: 4, parent: E4_3_2,
  pcf_id: 10311,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: ProductionOrder, words: "a batch on its production line" }, {
    start: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    uses: proposed([{ record: BillOfMaterials }, { record: Lot }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed({ record: QualityStandard }, TEMPLATE_DRAFT),
    result: proposed([{ record: ProductionOrder }, { record: Lot }], TEMPLATE_DRAFT),
    watched: proposed({ computed: ProductionPerformanceComputation, from: E4_3_2_5 }, TEMPLATE_DRAFT),
    owner: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProductionOrder, type: "stored", place: "inside" },
    { record: Lot, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductionOrder, place: "inside" },
    { record: Lot, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FloorWorker, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
