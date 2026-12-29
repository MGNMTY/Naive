import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapacityUtilizationComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_1_5_12, E4_1_6 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { DistributionLimit } from "../../../../../records/types/distribution-limit.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { Lease } from "../../../../../records/types/lease.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";

// APQC PCF 8.0, element 10267, name: "Establish distribution center layout constraints"
// APQC PCF 8.0, element 10267, definition: "Instituting the constraints for creating a layout for distribution center. Consider factors such as the number of customers, demand forecasting, product groups, condition of product conservation, warehousing, and transportation management."
// Ours, printed from the slots below, name: "Set each requirement of any plan for the layout of a warehouse"
// Ours, printed from the slots below, definition: "Set each requirement of any plan for the layout of a warehouse, so that whoever makes any plan for the layout of a warehouse, and whoever checks it, mean the same thing by done. What must hold is stated by the procurement plan record. Where it comes from is stated by the fixed asset record and the lease record. What must meet it is stated by the fixed asset record and the lease record. By when it must hold is stated by the procurement plan record. That it holds is shown by capacity utilization, which activity 4.1.5.12 computes. It is changed or dropped only by the decision rights record. It starts when a distribution plan is drafted, a facility changes, a lease changes or a carrier changes. It reads the fixed asset and lease records. It is held to the function switch record. The supply chain agent performs it. It writes the distribution limit and procurement plan records."
export const e4_1_6_1: Element = {
  id: "4.1.6.1", level: 4, parent: E4_1_6,
  pcf_id: 10267,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: FixedAsset, words: "any plan for the layout of a warehouse" }, {
    must_hold: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: FixedAsset }, { record: Lease }], TEMPLATE_DRAFT),
    met_by: proposed([{ record: FixedAsset }, { record: Lease }], TEMPLATE_DRAFT),
    due: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    check: proposed({ computed: CapacityUtilizationComputation, from: E4_1_5_12 }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: DistributionLimit, type: "stored", place: "inside" }, { record: ProcurementPlan, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: Lease, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
