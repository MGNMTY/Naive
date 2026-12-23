import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { LandedCostComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_1_5, E4_1_5_11 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { InventoryItem } from "../../../../../records/types/inventory-item.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 10261, name: "Manage partner load plan"
// APQC PCF 8.0, element 10261, definition: "Administering the load plan for partners. Manage the delivery, and dispatch from the source to the partners."
// Ours, printed from the slots below, name: "Manage the plan for the loads sent to and carried by partners"
// Ours, printed from the slots below, definition: "Manage the plan for the loads sent to and carried by partners, so that those who work on the loads sent to and carried by partners reach one result by a date, and each knows their part. The result it is meant to reach is stated by the procurement plan record. The work that gets there is stated by the procurement plan record. Who does each part is stated by the supplier record and the procurement plan record. By when each part is done is stated by the procurement plan record. The money and hours it may use are stated by landed cost, which activity 4.1.5.11 computes. What it takes for granted is stated by the supplier record and the inventory item record. Whether it is on course is seen from the shipment record. It is approved only by the decision rights record. It starts when the inventory item record is written. It reads the procurement plan, supplier and inventory item records. It is held to the function switch record. The supply chain agent performs it. It writes the procurement plan record."
export const e4_1_5_10: Element = {
  id: "4.1.5.10", level: 4, parent: E4_1_5,
  pcf_id: 10261,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PlanTemplate, { of: Supplier, words: "the loads sent to and carried by partners" }, {
    result: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    work: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    who: proposed([{ record: Supplier }, { record: ProcurementPlan }], TEMPLATE_DRAFT),
    dates: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    cost: proposed({ computed: LandedCostComputation, from: E4_1_5_11 }, TEMPLATE_DRAFT),
    assumptions: proposed([{ record: Supplier }, { record: InventoryItem }], TEMPLATE_DRAFT),
    progress: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: InventoryItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
