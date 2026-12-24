import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_1_4, E13_1_5, E13_7_3, E13_8_10, E13_8_5, E13_8_6 } from "../../../capabilities/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_4_3 } from "../../../service-delivery/handles.ts";
import { FunctionSwitchControl, InventoryAccuracy, InventoryAccuracyComputation, ProductAvailability, ProductAvailabilityComputation, SalesOrderAccepted, StockPosition, StockPositionComputation, SupplyChainAgent, ThirdPartyPerformance, ThirdPartyPerformanceComputation } from "../../../shared/owed.ts";
import { E4_4, E4_4_3_5, E4_4_4 } from "../../handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { InventoryItem } from "../../../../records/types/inventory-item.record.ts";
import { Lot } from "../../../../records/types/lot.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { ProcurementPlan } from "../../../../records/types/procurement-plan.record.ts";
import { ProductionOrder } from "../../../../records/types/production-order.record.ts";
import { PurchaseOrder } from "../../../../records/types/purchase-order.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { Shipment } from "../../../../records/types/shipment.record.ts";
import { StockCount } from "../../../../records/types/stock-count.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";

const DeliveryArrived = owed("delivery-arrived", "trigger", "an event with no module yet", "a delivery arrives");
const StockCountDue = owed("stock-count-due", "trigger", "a schedule with no module yet", "a stock count falls due");

// APQC PCF 8.0, element 10340, name: "Operate warehousing"
// APQC PCF 8.0, element 10340, definition: "Tracking the inventory deployment. Accept and store products. Ship the products. Measure the accuracy of the inventory. Assess the performance of the outsourced logistics activities. Suggested KPIs"
// Ours, printed from the slots below, name: "Run the process for storing goods and getting orders out of the warehouse"
// Ours, printed from the slots below, definition: "Run the process for storing goods and getting orders out of the warehouse, so that storing goods and getting orders out of the warehouse comes out the same way each time, whoever does the work. What starts it is stated by the shipment record and the sales order record. What it takes in is stated by the inventory item record and the lot record. The steps are stated by the process record. The rules it is held to are stated by the procurement plan record. What comes out is stated by the shipment record and the stock count record. Whether it goes right is seen from inventory accuracy, which activity 4.4.3.5 computes. Who answers for it is stated by the process record. It starts when a delivery arrives, a sales order is accepted or a stock count falls due. It reads the shipment, sales order, inventory item, lot, purchase order, production order, supplier and procurement plan records. It is held to the function switch record. The supply chain agent performs it. It writes the stock count and shipment records. It computes stock position, product availability, inventory accuracy and third party performance."
export const e4_4_3: Element = {
  id: "4.4.3", level: 3, parent: E4_4,
  pcf_id: 10340,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: InventoryItem, words: "storing goods and getting orders out of the warehouse" }, {
    start: proposed([{ record: Shipment }, { record: SalesOrder }], TEMPLATE_DRAFT),
    uses: proposed([{ record: InventoryItem }, { record: Lot }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    result: proposed([{ record: Shipment }, { record: StockCount }], TEMPLATE_DRAFT),
    watched: proposed({ computed: InventoryAccuracyComputation, from: E4_4_3_5 }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: StockCount, type: "stored", place: "inside" },
    { record: Shipment, type: "stored", place: "inside" },
    { record: StockPosition, type: "computed", place: "inside", by: StockPositionComputation },
    { record: ProductAvailability, type: "computed", place: "inside", by: ProductAvailabilityComputation },
    { record: InventoryAccuracy, type: "computed", place: "inside", by: InventoryAccuracyComputation },
    { record: ThirdPartyPerformance, type: "computed", place: "inside", by: ThirdPartyPerformanceComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Shipment, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: InventoryItem, place: "inside" },
    { record: Lot, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: ProductionOrder, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: ProcurementPlan, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: FunctionSwitchControl, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: DeliveryArrived },
    { kind: "event", ref: SalesOrderAccepted },
    { kind: "schedule", ref: StockCountDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_7_3,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E4_4_4,"kind":"input"},{"to":E13_1_4,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E5_4_3,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_8_5,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
