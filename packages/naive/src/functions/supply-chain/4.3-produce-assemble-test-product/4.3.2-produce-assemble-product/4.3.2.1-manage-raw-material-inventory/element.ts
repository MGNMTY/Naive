import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InventoryTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FloorWorker } from "../../../../shared/owed.ts";
import { E4_3_2 } from "../../../handles.ts";
import { BillOfMaterials } from "../../../../../records/types/bill-of-materials.record.ts";
import { InventoryItem } from "../../../../../records/types/inventory-item.record.ts";
import { Lot } from "../../../../../records/types/lot.record.ts";
import { ProductionOrder } from "../../../../../records/types/production-order.record.ts";
import { PurchaseOrder } from "../../../../../records/types/purchase-order.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";
import { StockCount } from "../../../../../records/types/stock-count.record.ts";

// APQC PCF 8.0, element 10310, name: "Manage raw material inventory"
// APQC PCF 8.0, element 10310, definition: "Administering the inventory of raw materials. Manage the total cost of all component parts in stock but not yet used. Manage the cost of the direct materials (i.e., materials incorporated into the final product) and indirect materials (i.e., materials not incorporated into the final product but consumed during the production process)."
// Ours, printed from the slots below, name: "Keep and issue the inventory of raw material for making the product"
// Ours, printed from the slots below, definition: "Keep and issue the inventory of raw material for making the product, so that there is enough raw material for making the product when it is needed, and no money sits in what is not. What is held, and how much, is stated by the inventory item record. Its place is stated by the inventory item record. What comes in and goes out is stated by the lot record and the shipment record. When more is ordered is stated by the inventory item record. What it is worth is stated by the purchase order record. That the count is right is shown by the stock count record. It starts when a production order is released. It reads the production order, bill of materials, inventory item and lot records. It is held to the function switch record. The floor worker performs it. It writes the lot record."
export const e4_3_2_1: Element = {
  id: "4.3.2.1", level: 4, parent: E4_3_2,
  pcf_id: 10310,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("keep and issue", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InventoryTemplate, { of: InventoryItem, words: "raw material for making the product" }, {
    what: proposed({ record: InventoryItem }, TEMPLATE_DRAFT),
    where: proposed({ record: InventoryItem }, TEMPLATE_DRAFT),
    moves: proposed([{ record: Lot }, { record: Shipment }], TEMPLATE_DRAFT),
    reorder: proposed({ record: InventoryItem }, TEMPLATE_DRAFT),
    worth: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    checked: proposed({ record: StockCount }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Lot, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductionOrder, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
    { record: InventoryItem, place: "inside" },
    { record: Lot, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FloorWorker, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
