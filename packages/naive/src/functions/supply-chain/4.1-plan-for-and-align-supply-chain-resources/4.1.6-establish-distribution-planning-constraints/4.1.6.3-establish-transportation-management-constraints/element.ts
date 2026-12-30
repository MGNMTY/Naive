import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_1_6 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { DistributionLimit } from "../../../../../records/types/distribution-limit.record.ts";
import { InventoryItem } from "../../../../../records/types/inventory-item.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 10269, name: "Establish transportation management constraints"
// APQC PCF 8.0, element 10269, definition: "Identifying any potential constraints while deciding on the dispatch and delivery plan from the source to the various distribution centers. Decide how the inventory will be transported , which and how many transportation means to use, what route to take, etc."
// Ours, printed from the slots below, name: "Set each requirement of any plan for the routes and vehicles that carry products"
// Ours, printed from the slots below, definition: "Set each requirement of any plan for the routes and vehicles that carry products, so that whoever makes any plan for the routes and vehicles that carry products, and whoever checks it, mean the same thing by done. What must hold is stated by the procurement plan record. Where it comes from is stated by the supplier record and the inventory item record. What must meet it is stated by the supplier record and the shipment record. By when it must hold is stated by the procurement plan record. That it holds is shown by the shipment record. It is changed or dropped only by the decision rights record. It starts when a distribution plan is drafted, a facility changes, a lease changes or a carrier changes. It reads the supplier and inventory item records. It is held to the function switch record. The supply chain agent performs it. It writes the distribution limit and procurement plan records."
export const e4_1_6_3: Element = {
  id: "4.1.6.3", level: 4, parent: E4_1_6,
  pcf_id: 10269,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.62), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: Supplier, words: "any plan for the routes and vehicles that carry products" }, {
    must_hold: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Supplier }, { record: InventoryItem }], TEMPLATE_DRAFT),
    met_by: proposed([{ record: Supplier }, { record: Shipment }], TEMPLATE_DRAFT),
    due: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    check: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: DistributionLimit, type: "stored", place: "inside" }, { record: ProcurementPlan, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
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
