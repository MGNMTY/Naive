import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { InventoryAccuracyComputation, ProductAvailabilityComputation, StockPosition, StockPositionComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_4_3, E4_4_3_1, E4_4_3_3, E4_4_3_5 } from "../../../handles.ts";
import { InventoryItem } from "../../../../../records/types/inventory-item.record.ts";
import { Lot } from "../../../../../records/types/lot.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { ProductionOrder } from "../../../../../records/types/production-order.record.ts";
import { PurchaseOrder } from "../../../../../records/types/purchase-order.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";
import { StockCount } from "../../../../../records/types/stock-count.record.ts";

// APQC PCF 8.0, element 10353, name: "Manage and track inventory deployment"
// APQC PCF 8.0, element 10353, definition: "Tracking the logistical act of delivering or releasing an inventory item or entity to targeted end users. Track how much inventory has been deployed at all the distribution centers, individually."
// Ours, printed from the slots below, name: "Track the information about how much stock is held or promised at each place"
// Ours, printed from the slots below, definition: "Track the information about how much stock is held or promised at each place, so that anyone who may see it can rely on what is on record about how much stock is held or promised at each place. What it says is stated by stock position, which activity 4.4.3.1 computes. Where it comes from is stated by the stock count record, the shipment record and the sales order record. What it is used for is stated by product availability, which activity 4.4.3.3 computes. That it is right is shown by inventory accuracy, which activity 4.4.3.5 computes. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because it is worked out each time it is read and never kept. It starts when a delivery arrives, a sales order is accepted or a stock count falls due. It reads the stock count, shipment, sales order, purchase order, production order, inventory item and lot records. It is held to the function switch record. The supply chain agent performs it. It computes stock position."
export const e4_4_3_1: Element = {
  id: "4.4.3.1", level: 4, parent: E4_4_3,
  pcf_id: 10353,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("track", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: InventoryItem, words: "how much stock is held or promised at each place" }, {
    holds: proposed({ computed: StockPositionComputation, from: E4_4_3_1 }, TEMPLATE_DRAFT),
    source: proposed([{ record: StockCount }, { record: Shipment }, { record: SalesOrder }], TEMPLATE_DRAFT),
    used_for: proposed({ computed: ProductAvailabilityComputation, from: E4_4_3_3 }, TEMPLATE_DRAFT),
    correct: proposed({ computed: InventoryAccuracyComputation, from: E4_4_3_5 }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "it is worked out each time it is read and never kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: StockPosition, type: "computed", place: "inside", by: StockPositionComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StockCount, place: "inside" },
    { record: Shipment, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: ProductionOrder, place: "inside" },
    { record: InventoryItem, place: "inside" },
    { record: Lot, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
