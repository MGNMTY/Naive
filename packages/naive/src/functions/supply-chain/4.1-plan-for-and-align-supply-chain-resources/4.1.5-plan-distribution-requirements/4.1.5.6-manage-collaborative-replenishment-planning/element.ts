import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { StockPositionComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_1_5, E4_4_3_1 } from "../../../handles.ts";
import { owed } from "../../../../../records/record-type.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { InventoryItem } from "../../../../../records/types/inventory-item.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10256, name: "Manage collaborative replenishment planning"
// APQC PCF 8.0, element 10256, definition: "Administering the plan for collaborative replenishment of goods. Replenish inventory by creating a plan in case of faulty production."
// Ours, printed from the slots below, name: "Manage the plan for refilling stock together with suppliers and partners"
// Ours, printed from the slots below, definition: "Manage the plan for refilling stock together with suppliers and partners, so that those who work on refilling stock together with suppliers and partners reach one result by a date, and each knows their part. The result it is meant to reach is stated by the inventory item record. The work that gets there is stated by the procurement plan record. Who does each part is stated by the procurement plan record and the supplier record. By when each part is done is stated by the procurement plan record. The money and hours it may use are stated by the procurement plan record. What it takes for granted is stated by the forecast record and the supplier record. Whether it is on course is seen from stock position, which activity 4.4.3.1 computes. It is approved only by the decision rights record. It starts when a demand forecast is recorded, a destination is added, a partner is added or dispatch plan attainment falls below its line. It reads the procurement plan, supplier and relationship records. It is held to the function switch record. The supply chain agent performs it. It writes the procurement plan record."
export const e4_1_5_6: Element = {
  id: "4.1.5.6", level: 4, parent: E4_1_5,
  pcf_id: 10256,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: Supplier, words: "refilling stock together with suppliers and partners" }, {
    result: proposed({ record: InventoryItem }, TEMPLATE_DRAFT),
    work: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    who: proposed([{ record: ProcurementPlan }, { record: Supplier }], TEMPLATE_DRAFT),
    dates: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    cost: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    assumptions: proposed([{ record: Forecast }, { record: Supplier }], TEMPLATE_DRAFT),
    progress: proposed({ computed: StockPositionComputation, from: E4_4_3_1 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
