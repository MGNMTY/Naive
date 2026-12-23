import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InventoryTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { InventoryAccuracyComputation, StockPosition, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_1_5, E4_4_3_5 } from "../../../handles.ts";
import { BillOfMaterials } from "../../../../../records/types/bill-of-materials.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { ProductionOrder } from "../../../../../records/types/production-order.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";

// APQC PCF 8.0, element 10255, name: "Calculate consolidation at source"
// APQC PCF 8.0, element 10255, definition: "Determining the aggregate volume of products/services consolidated at the source. Calculate the number of finished products that are ready to be delivered to the customers, particularly at one date."
// Ours, printed from the slots below, name: "Calculate the inventory of finished stock gathered in one place to be sent out together"
// Ours, printed from the slots below, definition: "Calculate the inventory of finished stock gathered in one place to be sent out together, so that there is enough finished stock gathered in one place to be sent out together when it is needed, and no money sits in what is not. What is held, and how much, is stated by the procurement plan record. Its place is stated by the procurement plan record. What comes in and goes out is stated by the production order record and the shipment record. When more is ordered is stated by the production order record. What it is worth is stated by the bill of materials record. That the count is right is shown by inventory accuracy, which activity 4.4.3.5 computes. It starts when a demand forecast is recorded, a destination is added, a partner is added or dispatch plan attainment falls below its line. It reads the procurement plan and stock position records. It is held to the function switch record. The supply chain agent performs it. It writes the procurement plan record."
export const e4_1_5_5: Element = {
  id: "4.1.5.5", level: 4, parent: E4_1_5,
  pcf_id: 10255,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("calculate", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InventoryTemplate, { of: Shipment, words: "finished stock gathered in one place to be sent out together" }, {
    what: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    where: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    moves: proposed([{ record: ProductionOrder }, { record: Shipment }], TEMPLATE_DRAFT),
    reorder: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    worth: proposed({ record: BillOfMaterials }, TEMPLATE_DRAFT),
    checked: proposed({ computed: InventoryAccuracyComputation, from: E4_4_3_5 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: StockPosition, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
