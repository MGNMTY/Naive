import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_4_3 } from "../../../handles.ts";
import { Inspection } from "../../../../../records/types/inspection.record.ts";
import { InventoryItem } from "../../../../../records/types/inventory-item.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { PurchaseOrder } from "../../../../../records/types/purchase-order.record.ts";
import { QualityStandard } from "../../../../../records/types/quality-standard.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";
import { StockCount } from "../../../../../records/types/stock-count.record.ts";

// APQC PCF 8.0, element 10354, name: "Receive, inspect, and store inbound deliveries"
// APQC PCF 8.0, element 10354, definition: "Coordinating the incoming inbound materials/products. Accept the delivery of these materials and the subsequent storage. Track them at the warehouse/distribution center."
// Ours, printed from the slots below, name: "Run the process for taking a delivery into the warehouse"
// Ours, printed from the slots below, definition: "Run the process for taking a delivery into the warehouse, so that taking a delivery into the warehouse comes out the same way each time, whoever does the work. What starts it is stated by the shipment record. What it takes in is stated by the shipment record and the purchase order record. The steps are stated by the process record. The rules it is held to are stated by the quality standard record. What comes out is stated by the shipment record. Whether it goes right is seen from the inspection record and the stock count record. Who answers for it is stated by the process record. It starts when a delivery arrives, a sales order is accepted or a stock count falls due. It reads the shipment, purchase order and inventory item records. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record."
export const e4_4_3_2: Element = {
  id: "4.4.3.2", level: 4, parent: E4_4_3,
  pcf_id: 10354,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Shipment, words: "taking a delivery into the warehouse" }, {
    start: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    uses: proposed([{ record: Shipment }, { record: PurchaseOrder }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed({ record: QualityStandard }, TEMPLATE_DRAFT),
    result: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    watched: proposed([{ record: Inspection }, { record: StockCount }], TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Shipment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Shipment, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: InventoryItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
