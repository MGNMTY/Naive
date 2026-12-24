import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InventoryTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AvailableToPromise, AvailableToPromiseComputation, InventoryAccuracyComputation, StockPosition, StockPositionComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_1_2, E4_1_2_4, E4_4_3_1, E4_4_3_5 } from "../../../handles.ts";
import { BillOfMaterials } from "../../../../../records/types/bill-of-materials.record.ts";
import { InventoryItem } from "../../../../../records/types/inventory-item.record.ts";
import { ProductionOrder } from "../../../../../records/types/production-order.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";

// APQC PCF 8.0, element 10238, name: "Determine available to promise"
// APQC PCF 8.0, element 10238, definition: "Identify the volume of products/services that may be committed for delivery to fulfill sales. Figure out the amount of stock available. Forecast its volumes."
// Ours, printed from the slots below, name: "Work out the inventory of stock not yet promised to a customer"
// Ours, printed from the slots below, definition: "Work out the inventory of stock not yet promised to a customer, so that there is enough stock not yet promised to a customer when it is needed, and no money sits in what is not. What is held, and how much, is stated by available to promise, which activity 4.1.2.4 computes. Its place is stated by stock position, which activity 4.4.3.1 computes. What comes in and goes out is stated by the production order record and the sales order record. When more is ordered is stated by the inventory item record. What it is worth is stated by the bill of materials record. That the count is right is shown by inventory accuracy, which activity 4.4.3.5 computes. It starts when a period ends, a sales order lands outside the forecast band or a person switches on planning and aligning supply chain resources. It reads the stock position, production order and sales order records. It is held to the function switch and decision rights records. The supply chain agent performs it. It computes available to promise."
export const e4_1_2_4: Element = {
  id: "4.1.2.4", level: 4, parent: E4_1_2,
  pcf_id: 10238,
  verb: { generic: proposed("combine", TEMPLATE_DRAFT), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InventoryTemplate, { of: SalesOrder, words: "stock not yet promised to a customer" }, {
    what: proposed({ computed: AvailableToPromiseComputation, from: E4_1_2_4 }, TEMPLATE_DRAFT),
    where: proposed({ computed: StockPositionComputation, from: E4_4_3_1 }, TEMPLATE_DRAFT),
    moves: proposed([{ record: ProductionOrder }, { record: SalesOrder }], TEMPLATE_DRAFT),
    reorder: proposed({ record: InventoryItem }, TEMPLATE_DRAFT),
    worth: proposed({ record: BillOfMaterials }, TEMPLATE_DRAFT),
    checked: proposed({ computed: InventoryAccuracyComputation, from: E4_4_3_5 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: AvailableToPromise, type: "computed", place: "inside", by: AvailableToPromiseComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StockPosition, place: "inside" },
    { record: ProductionOrder, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to promise", DEFINITION_CUE, 0.72, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
