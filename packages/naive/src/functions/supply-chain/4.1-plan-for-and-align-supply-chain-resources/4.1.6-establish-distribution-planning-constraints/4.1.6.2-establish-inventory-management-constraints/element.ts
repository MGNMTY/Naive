import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { StockPositionComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_1_6, E4_4_3_1 } from "../../../handles.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { DistributionLimit } from "../../../../../records/types/distribution-limit.record.ts";
import { InventoryItem } from "../../../../../records/types/inventory-item.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";

// APQC PCF 8.0, element 10268, name: "Establish inventory management constraints"
// APQC PCF 8.0, element 10268, definition: "Determining any problems that might be faced while managing inventory. Identify problems and possible issues in managing the warehousing of the raw materials, spares, and other items of inventory. Take stock of inventory needs, and determine the exact quantity of the inventory needed in the near future."
// Ours, printed from the slots below, name: "Set each requirement of any plan for how much stock to hold and for how long"
// Ours, printed from the slots below, definition: "Set each requirement of any plan for how much stock to hold and for how long, so that whoever makes any plan for how much stock to hold and for how long, and whoever checks it, mean the same thing by done. What must hold is stated by the procurement plan record. Where it comes from is stated by the inventory item record and the budget record. What must meet it is stated by the procurement plan record. By when it must hold is stated by the procurement plan record. That it holds is shown by stock position, which activity 4.4.3.1 computes. It is changed or dropped only by the decision rights record. It starts when a distribution plan is drafted, a facility changes, a lease changes or a carrier changes. It reads the inventory item and budget records. It is held to the function switch record. The supply chain agent performs it. It writes the distribution limit and procurement plan records."
export const e4_1_6_2: Element = {
  id: "4.1.6.2", level: 4, parent: E4_1_6,
  pcf_id: 10268,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.56), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: InventoryItem, words: "any plan for how much stock to hold and for how long" }, {
    must_hold: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: InventoryItem }, { record: Budget }], TEMPLATE_DRAFT),
    met_by: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    due: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    check: proposed({ computed: StockPositionComputation, from: E4_4_3_1 }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: DistributionLimit, type: "stored", place: "inside" }, { record: ProcurementPlan, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: InventoryItem, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
