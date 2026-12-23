import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InventoryTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { InventoryAccuracyComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_1_5, E4_4_3_5 } from "../../../handles.ts";
import { owed } from "../../../../../records/record-type.ts";
import { BillOfMaterials } from "../../../../../records/types/bill-of-materials.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { InventoryItem } from "../../../../../records/types/inventory-item.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10253, name: "Determine finished goods inventory requirements at destination"
// APQC PCF 8.0, element 10253, definition: "Interact with the concerned person at the destination to validate the requirements and to avoid any miscommunication of information."
// Ours, printed from the slots below, name: "Determine the inventory of finished stock at each destination"
// Ours, printed from the slots below, definition: "Determine the inventory of finished stock at each destination, so that there is enough finished stock at each destination when it is needed, and no money sits in what is not. What is held, and how much, is stated by the procurement plan record. Its place is stated by the procurement plan record. What comes in and goes out is stated by the sales order record and the shipment record. When more is ordered is stated by the inventory item record. What it is worth is stated by the bill of materials record. That the count is right is shown by inventory accuracy, which activity 4.4.3.5 computes. It starts when a demand forecast is recorded, a destination is added, a partner is added or dispatch plan attainment falls below its line. It reads the forecast, sales order and relationship records. It is held to the function switch record. The supply chain agent performs it. It writes the procurement plan record."
export const e4_1_5_2: Element = {
  id: "4.1.5.2", level: 4, parent: E4_1_5,
  pcf_id: 10253,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.47), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InventoryTemplate, { of: InventoryItem, words: "finished stock at each destination" }, {
    what: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    where: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    moves: proposed([{ record: SalesOrder }, { record: Shipment }], TEMPLATE_DRAFT),
    reorder: proposed({ record: InventoryItem }, TEMPLATE_DRAFT),
    worth: proposed({ record: BillOfMaterials }, TEMPLATE_DRAFT),
    checked: proposed({ computed: InventoryAccuracyComputation, from: E4_4_3_5 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Forecast, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to validate the requirements and to avoid any miscommunication of information", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
