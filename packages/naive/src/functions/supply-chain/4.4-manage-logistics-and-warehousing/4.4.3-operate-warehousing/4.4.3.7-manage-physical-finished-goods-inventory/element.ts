import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InventoryTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { StockPosition, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_4_3 } from "../../../handles.ts";
import { BillOfMaterials } from "../../../../../records/types/bill-of-materials.record.ts";
import { InventoryItem } from "../../../../../records/types/inventory-item.record.ts";
import { Lot } from "../../../../../records/types/lot.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";
import { StockCount } from "../../../../../records/types/stock-count.record.ts";

// APQC PCF 8.0, element 10359, name: "Manage physical finished goods inventory"
// APQC PCF 8.0, element 10359, definition: "Administering the movement of the finished products that are processed by the organization through its warehouses. Track goods through the use of systems such as barcodes in order to monitor the volumes available, quantity of out- flowing goods, remaining shelf life of the product, etc.--ultimately, to best manage the warehouse capacity."
// Ours, printed from the slots below, name: "Look after the inventory of finished product in the warehouse"
// Ours, printed from the slots below, definition: "Look after the inventory of finished product in the warehouse, so that there is enough finished product in the warehouse when it is needed, and no money sits in what is not. What is held, and how much, is stated by the inventory item record. Its place is stated by the inventory item record. What comes in and goes out is stated by the shipment record and the stock count record. When more is ordered is stated by the inventory item record. What it is worth is stated by the bill of materials record. That the count is right is shown by the stock count record. It starts when the stock position record is written. It reads the inventory item, lot and stock position records. It is held to the function switch record. The supply chain agent performs it. It writes the stock count record."
export const e4_4_3_7: Element = {
  id: "4.4.3.7", level: 4, parent: E4_4_3,
  pcf_id: 10359,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("look after", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InventoryTemplate, { of: InventoryItem, words: "finished product in the warehouse" }, {
    what: proposed({ record: InventoryItem }, TEMPLATE_DRAFT),
    where: proposed({ record: InventoryItem }, TEMPLATE_DRAFT),
    moves: proposed([{ record: Shipment }, { record: StockCount }], TEMPLATE_DRAFT),
    reorder: proposed({ record: InventoryItem }, TEMPLATE_DRAFT),
    worth: proposed({ record: BillOfMaterials }, TEMPLATE_DRAFT),
    checked: proposed({ record: StockCount }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: StockCount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: InventoryItem, place: "inside" },
    { record: Lot, place: "inside" },
    { record: StockPosition, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
