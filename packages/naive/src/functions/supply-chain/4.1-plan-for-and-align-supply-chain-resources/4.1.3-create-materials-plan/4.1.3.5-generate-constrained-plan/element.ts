import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { LaborAndMaterialsPolicyControl, StockPosition, StockPositionComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_1_3, E4_4_3_1 } from "../../../handles.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { InventoryItem } from "../../../../../records/types/inventory-item.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { ProductionStrategy } from "../../../../../records/types/production-strategy.record.ts";
import { PurchaseOrder } from "../../../../../records/types/purchase-order.record.ts";

// APQC PCF 8.0, element 10246, name: "Generate constrained plan"
// APQC PCF 8.0, element 10246, definition: "Generating a bounded plan that takes stock of the actual supply chain scenario. Take stock of all information collected while creating an inventory supply plan."
// Ours, printed from the slots below, name: "Create the plan for the materials that can really be had in time"
// Ours, printed from the slots below, definition: "Create the plan for the materials that can really be had in time, so that those who work on the materials that can really be had in time reach one result by a date, and each knows their part. The result it is meant to reach is stated by the forecast record. The work that gets there is stated by the procurement plan record. Who does each part is stated by the procurement plan record. By when each part is done is stated by the procurement plan record. The money and hours it may use are stated by the procurement plan record and the budget record. What it takes for granted is stated by the production strategy record and the purchase order record. Whether it is on course is seen from stock position, which activity 4.4.3.1 computes and the purchase order record. It is approved only by the decision rights record. It starts when a demand forecast is recorded, a bill of materials changes or a supplier's capacity changes. It reads the procurement plan, production strategy, stock position and purchase order records. It is held to the labor and materials policy record. The supply chain agent performs it. It writes the procurement plan record."
export const e4_1_3_5: Element = {
  id: "4.1.3.5", level: 4, parent: E4_1_3,
  pcf_id: 10246,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("create", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: InventoryItem, words: "the materials that can really be had in time" }, {
    result: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    work: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    who: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    cost: proposed([{ record: ProcurementPlan }, { record: Budget }], TEMPLATE_DRAFT),
    assumptions: proposed([{ record: ProductionStrategy }, { record: PurchaseOrder }], TEMPLATE_DRAFT),
    progress: proposed([{ computed: StockPositionComputation, from: E4_4_3_1 }, { record: PurchaseOrder }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: ProductionStrategy, place: "inside" },
    { record: StockPosition, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: LaborAndMaterialsPolicyControl, source: E4_1_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
