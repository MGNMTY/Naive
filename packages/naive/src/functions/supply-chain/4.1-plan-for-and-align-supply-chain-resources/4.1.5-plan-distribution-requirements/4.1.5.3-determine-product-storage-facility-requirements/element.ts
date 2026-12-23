import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapacityUtilizationComputation, StockPosition, StorageFacilityRequest, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_1_5, E4_1_5_12, E4_1_5_3 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Lease } from "../../../../../records/types/lease.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";

// APQC PCF 8.0, element 19555, name: "Determine product storage facility requirements"
// APQC PCF 8.0, element 19555, definition: "Evaluate constraints, needs, parameters, and conditions for physical storage and retrieval of components or products for future use or shipment in a storage facility within a certain timeframe."
// Ours, printed from the slots below, name: "Determine each requirement of the building that products are stored in"
// Ours, printed from the slots below, definition: "Determine each requirement of the building that products are stored in, so that whoever makes the building that products are stored in, and whoever checks it, mean the same thing by done. What must hold is stated by a storage facility request that activity 4.1.5.3 raises. Where it comes from is stated by the procurement plan record. What must meet it is stated by the lease record. By when it must hold is stated by a storage facility request that activity 4.1.5.3 raises. That it holds is shown by capacity utilization, which activity 4.1.5.12 computes. It is changed or dropped only by the decision rights record. It starts when the procurement plan record is written. It reads the procurement plan, lease and stock position records. It is held to the function switch record. The supply chain agent performs it. It raises a storage facility request."
export const e4_1_5_3: Element = {
  id: "4.1.5.3", level: 4, parent: E4_1_5,
  pcf_id: 19555,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: Lease, words: "the building that products are stored in" }, {
    must_hold: proposed({ request: StorageFacilityRequest, raised_by: E4_1_5_3 }, TEMPLATE_DRAFT),
    asked_by: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    met_by: proposed({ record: Lease }, TEMPLATE_DRAFT),
    due: proposed({ request: StorageFacilityRequest, raised_by: E4_1_5_3 }, TEMPLATE_DRAFT),
    check: proposed({ computed: CapacityUtilizationComputation, from: E4_1_5_12 }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: StorageFacilityRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: Lease, place: "inside" },
    { record: StockPosition, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
