import { BUSINESS } from "../../../../core/element-id.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { PlanTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { BillOfMaterialsRevisionRequest, DemandForecastRecorded, FunctionSwitchControl, LaborAndMaterialsPolicyControl, StockPosition, StockPositionComputation, SupplierContract, SupplyChainAgent } from "../../../shared/owed.ts";
import { E4, E4_1, E4_4_3_1 } from "../../handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { BillOfMaterials } from "../../../../records/types/bill-of-materials.record.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { InventoryItem } from "../../../../records/types/inventory-item.record.ts";
import { ProcurementPlan } from "../../../../records/types/procurement-plan.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { ProductionStrategy } from "../../../../records/types/production-strategy.record.ts";
import { PurchaseOrder } from "../../../../records/types/purchase-order.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { SupplierCapacity } from "../../../../records/types/supplier-capacity.record.ts";

const BillOfMaterialsChanged = owed("bill-of-materials-changed", "trigger", "an event with no module yet", "a bill of materials changes");
const SupplierCapacityChanged = owed("supplier-capacity-changed", "trigger", "an event with no module yet", "a supplier's capacity changes");

// APQC PCF 8.0, element 10223, name: "Create materials plan"
// APQC PCF 8.0, element 10223, definition: "Developing a scheme that allows for advance planning for the availability of raw materials and spares. Start with an unconstrained plan, and refine based on supply chain realities by identifying critical materials required for production, checking material specifications, and collaborating with all vendors over the supply."
// Ours, printed from the slots below, name: "Create the plan for the materials that products are made from"
// Ours, printed from the slots below, definition: "Create the plan for the materials that products are made from, so that those who work on the materials that products are made from reach one result by a date, and each knows their part. The result it is meant to reach is stated by the forecast record. The work that gets there is stated by the procurement plan record. Who does each part is stated by the procurement plan record. By when each part is done is stated by the procurement plan record. The money and hours it may use are stated by the procurement plan record and the budget record. What it takes for granted is stated by the forecast record and the supplier record. Whether it is on course is seen from stock position, which activity 4.4.3.1 computes and the purchase order record. It is approved only by the decision rights record. It starts when a demand forecast is recorded, a bill of materials changes or a supplier's capacity changes. It reads the forecast, product, production strategy, supplier, supplier contract, purchase order, stock position and bill of materials records. It is held to the function switch and labor and materials policy records. The supply chain agent performs it. It writes the supplier capacity, procurement plan, inventory item and production strategy records. It raises a request to bill of materials revision."
export const e4_1_3: Element = {
  id: "4.1.3", level: 3, parent: E4_1,
  pcf_id: 10223,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PlanTemplate, { of: BillOfMaterials, words: "the materials that products are made from" }, {
    result: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    work: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    who: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    cost: proposed([{ record: ProcurementPlan }, { record: Budget }], TEMPLATE_DRAFT),
    assumptions: proposed([{ record: Forecast }, { record: Supplier }], TEMPLATE_DRAFT),
    progress: proposed([{ computed: StockPositionComputation, from: E4_4_3_1 }, { record: PurchaseOrder }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SupplierCapacity, type: "stored", place: "inside" },
    { record: ProcurementPlan, type: "stored", place: "inside" },
    { record: InventoryItem, type: "stored", place: "inside" },
    { record: ProductionStrategy, type: "stored", place: "inside" },
    { record: BillOfMaterialsRevisionRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Forecast, place: "inside" },
    { record: Product, place: "inside" },
    { record: ProductionStrategy, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: SupplierContract, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: StockPosition, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: LaborAndMaterialsPolicyControl, source: E4 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: DemandForecastRecorded },
    { kind: "event", ref: BillOfMaterialsChanged },
    { kind: "event", ref: SupplierCapacityChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
