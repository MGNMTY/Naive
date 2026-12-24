import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BillOfMaterialsRevisionRequest, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_1_3, E4_1_3_4 } from "../../../handles.ts";
import { BillOfMaterials } from "../../../../../records/types/bill-of-materials.record.ts";
import { Inspection } from "../../../../../records/types/inspection.record.ts";
import { InventoryItem } from "../../../../../records/types/inventory-item.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";

// APQC PCF 8.0, element 10245, name: "Monitor material specifications"
// APQC PCF 8.0, element 10245, definition: "Observing and surveying all inventory items in order to check for the veracity of their specifications. Monitor various attributes and characteristics for respective inventory items such as density, volume, and size, as well as contextualized specifications particular to the respective materials."
// Ours, printed from the slots below, name: "Monitor each requirement of each material that goes into a product"
// Ours, printed from the slots below, definition: "Monitor each requirement of each material that goes into a product, so that whoever makes each material that goes into a product, and whoever checks it, mean the same thing by done. What must hold is stated by the inventory item record. Where it comes from is stated by the product record. What must meet it is stated by the bill of materials record. By when it must hold is stated by the bill of materials record. That it holds is shown by the inspection record. It is changed or dropped only by a request to bill of materials revision that activity 4.1.3.4 raises. It starts when a demand forecast is recorded, a bill of materials changes or a supplier's capacity changes. It reads the inventory item, product and bill of materials records. It is held to the function switch and labor and materials policy records. The supply chain agent performs it. It writes the inventory item record. It raises a request to bill of materials revision."
export const e4_1_3_4: Element = {
  id: "4.1.3.4", level: 4, parent: E4_1_3,
  pcf_id: 10245,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: InventoryItem, words: "each material that goes into a product" }, {
    must_hold: proposed({ record: InventoryItem }, TEMPLATE_DRAFT),
    asked_by: proposed({ record: Product }, TEMPLATE_DRAFT),
    met_by: proposed({ record: BillOfMaterials }, TEMPLATE_DRAFT),
    due: proposed({ record: BillOfMaterials }, TEMPLATE_DRAFT),
    check: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    changed_by: proposed({ request: BillOfMaterialsRevisionRequest, raised_by: E4_1_3_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: InventoryItem, type: "stored", place: "inside" },
    { record: BillOfMaterialsRevisionRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: InventoryItem, place: "inside" },
    { record: Product, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("check for the veracity of their specifications", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
