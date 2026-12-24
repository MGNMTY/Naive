import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_1_4, E2_1_4_3 } from "../../../handles.ts";
import { ProcessRequest, ProductsAgent } from "../../../../shared/owed.ts";
import { BillOfMaterials } from "../../../../../records/types/bill-of-materials.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";

// APQC PCF 8.0, element 11743, name: "Manage routings"
// APQC PCF 8.0, element 11743, definition: "Controlling and executing the flow of operations from raw form to finished product in a defined format using industry applications/routing sheets for the specific product/service layout."
// Ours, printed from the slots below, name: "Manage the process for turning materials into a finished product"
// Ours, printed from the slots below, definition: "Manage the process for turning materials into a finished product, so that turning materials into a finished product comes out the same way each time, whoever does the work. What starts it is stated by the process record. What it takes in is stated by the bill of materials record and the fixed asset record. The steps are stated by the process record and a process request that activity 2.1.4.3 raises. The rules it is held to are stated by the process record. What comes out is stated by the product record. Whether it goes right is seen from the process record. Who answers for it is stated by the process record. It starts when the bill of materials record is written. It reads the product, bill of materials, process and fixed asset records. It is held to the term engine (EE-095) for classification terms and disclosure levels records. The products agent performs it. It raises a process request."
export const e2_1_4_3: Element = {
  id: "2.1.4.3", level: 4, parent: E2_1_4,
  pcf_id: 11743,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Process, words: "turning materials into a finished product" }, {
    start: proposed({ record: Process }, TEMPLATE_DRAFT),
    uses: proposed([{ record: BillOfMaterials }, { record: FixedAsset }], TEMPLATE_DRAFT),
    steps: proposed([{ record: Process }, { request: ProcessRequest, raised_by: E2_1_4_3 }], TEMPLATE_DRAFT),
    rules: proposed({ record: Process }, TEMPLATE_DRAFT),
    result: proposed({ record: Product }, TEMPLATE_DRAFT),
    watched: proposed({ record: Process }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcessRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
    { record: Process, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
