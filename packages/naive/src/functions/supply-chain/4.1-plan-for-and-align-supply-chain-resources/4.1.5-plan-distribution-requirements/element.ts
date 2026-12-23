import { BUSINESS } from "../../../../core/element-id.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { PlanTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { CapacityUtilization, CapacityUtilizationComputation, DemandForecastRecorded, DispatchAttainment, DispatchAttainmentComputation, FunctionSwitchControl, LandedCost, LandedCostComputation, StockPosition, StorageFacilityRequest, SupplyChainAgent } from "../../../shared/owed.ts";
import { E4_1, E4_1_5_11, E4_1_5_8 } from "../../handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { InventoryItem } from "../../../../records/types/inventory-item.record.ts";
import { Lease } from "../../../../records/types/lease.record.ts";
import { ProcurementPlan } from "../../../../records/types/procurement-plan.record.ts";
import { PurchaseOrder } from "../../../../records/types/purchase-order.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { Shipment } from "../../../../records/types/shipment.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const DestinationAdded = owed("destination-added", "trigger", "an event with no module yet", "a destination is added");
const PartnerAdded = owed("partner-added", "trigger", "an event with no module yet", "a partner is added");
const DispatchAttainmentBelowLine = owed("dispatch-attainment-below-line", "trigger", "an event with no module yet", "dispatch plan attainment falls below its line");

// APQC PCF 8.0, element 17042, name: "Plan distribution requirements"
// APQC PCF 8.0, element 17042, definition: "Maintaining master data of finished products and inventory. Identify the requirements of finished products at the destination, as well as partner requirements. Calculate the consolidation at source. Manage replenishment planning. Create and administer a dispatch plan. Calculate load plans for destinations and partners. Manage the cost of supplying these products. Ensure effective utilization of capacity."
// Ours, printed from the slots below, name: "Make the plan for getting finished products to every place that needs them"
// Ours, printed from the slots below, definition: "Make the plan for getting finished products to every place that needs them, so that those who work on getting finished products to every place that needs them reach one result by a date, and each knows their part. The result it is meant to reach is stated by the forecast record and the sales order record. The work that gets there is stated by the procurement plan record. Who does each part is stated by the procurement plan record. By when each part is done is stated by the procurement plan record. The money and hours it may use are stated by the procurement plan record and landed cost, which activity 4.1.5.11 computes. What it takes for granted is stated by the forecast record and the procurement plan record. Whether it is on course is seen from dispatch attainment, which activity 4.1.5.8 computes. It is approved only by the decision rights record. It starts when a demand forecast is recorded, a destination is added, a partner is added or dispatch plan attainment falls below its line. It reads the forecast, sales order, lease, stock position, supplier, shipment, purchase order and relationship records. It is held to the function switch record. The supply chain agent performs it. It writes the procurement plan and inventory item records. It raises a storage facility request. It computes dispatch attainment, landed cost and capacity utilization."
export const e4_1_5: Element = {
  id: "4.1.5", level: 3, parent: E4_1,
  pcf_id: 17042,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: Shipment, words: "getting finished products to every place that needs them" }, {
    result: proposed([{ record: Forecast }, { record: SalesOrder }], TEMPLATE_DRAFT),
    work: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    who: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    cost: proposed([{ record: ProcurementPlan }, { computed: LandedCostComputation, from: E4_1_5_11 }], TEMPLATE_DRAFT),
    assumptions: proposed([{ record: Forecast }, { record: ProcurementPlan }], TEMPLATE_DRAFT),
    progress: proposed({ computed: DispatchAttainmentComputation, from: E4_1_5_8 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProcurementPlan, type: "stored", place: "inside" },
    { record: InventoryItem, type: "stored", place: "inside" },
    { record: DispatchAttainment, type: "computed", place: "inside", by: DispatchAttainmentComputation },
    { record: LandedCost, type: "computed", place: "inside", by: LandedCostComputation },
    { record: CapacityUtilization, type: "computed", place: "inside", by: CapacityUtilizationComputation },
    { record: StorageFacilityRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Forecast, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Lease, place: "inside" },
    { record: StockPosition, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Shipment, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: FunctionSwitchControl, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: DemandForecastRecorded },
    { kind: "event", ref: DestinationAdded },
    { kind: "event", ref: PartnerAdded },
    { kind: "event", ref: DispatchAttainmentBelowLine },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
