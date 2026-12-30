import { BUSINESS } from "../../../../core/element-id.ts";
import { E10_1_4, E10_4_8 } from "../../../assets/handles.ts";
import { E13_1_4, E13_4_3 } from "../../../capabilities/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_3_2, E5_3_3, E5_3_4, E5_4_2, E5_4_3 } from "../../../service-delivery/handles.ts";
import { CapacityUtilizationComputation, DispatchAttainmentComputation, FunctionSwitchControl, SupplyChainAgent } from "../../../shared/owed.ts";
import { E1_3_5 } from "../../../strategy/handles.ts";
import { E4_1, E4_1_5, E4_1_5_12, E4_1_5_8, E4_4_3, E4_4_4, E4_4_5 } from "../../handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { DistributionLimit } from "../../../../records/types/distribution-limit.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { InventoryItem } from "../../../../records/types/inventory-item.record.ts";
import { Lease } from "../../../../records/types/lease.record.ts";
import { ProcurementPlan } from "../../../../records/types/procurement-plan.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";

const DistributionPlanDrafted = owed("distribution-plan-drafted", "trigger", "an event with no module yet", "a distribution plan is drafted");
const FacilityChanged = owed("facility-changed", "trigger", "an event with no module yet", "a facility changes");
const LeaseChanged = owed("lease-changed", "trigger", "an event with no module yet", "a lease changes");
const CarrierChanged = owed("carrier-changed", "trigger", "an event with no module yet", "a carrier changes");

// APQC PCF 8.0, element 10226, name: "Establish distribution planning constraints"
// APQC PCF 8.0, element 10226, definition: "Instituting the constraints for planning of distribution process. Create a plan that specifies every element in the distribution process from the blueprint of the distribution centers to how and when the inventory would reach the distribution centers."
// Ours, printed from the slots below, name: "Set each requirement of any plan for storing and moving products"
// Ours, printed from the slots below, definition: "Set each requirement of any plan for storing and moving products, so that whoever makes any plan for storing and moving products, and whoever checks it, mean the same thing by done. What must hold is stated by the procurement plan record. Where it comes from is stated by the lease record, the fixed asset record, the budget record and the supplier record. What must meet it is stated by the procurement plan record. By when it must hold is stated by the procurement plan record. That it holds is shown by capacity utilization, which activity 4.1.5.12 computes and dispatch attainment, which activity 4.1.5.8 computes. It is changed or dropped only by the decision rights record. It starts when a distribution plan is drafted, a facility changes, a lease changes or a carrier changes. It reads the lease, fixed asset, budget, inventory item and supplier records. It is held to the function switch record. The supply chain agent performs it. It writes the distribution limit and procurement plan records."
export const e4_1_6: Element = {
  id: "4.1.6", level: 3, parent: E4_1,
  pcf_id: 10226,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: E4_1_5, words: "any plan for storing and moving products" }, {
    must_hold: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Lease }, { record: FixedAsset }, { record: Budget }, { record: Supplier }], TEMPLATE_DRAFT),
    met_by: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    due: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    check: proposed([{ computed: CapacityUtilizationComputation, from: E4_1_5_12 }, { computed: DispatchAttainmentComputation, from: E4_1_5_8 }], TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DistributionLimit, type: "stored", place: "inside" }, { record: ProcurementPlan, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Lease, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Budget, place: "inside" },
    { record: InventoryItem, place: "inside" },
    { record: Supplier, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: FunctionSwitchControl, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: DistributionPlanDrafted },
    { kind: "event", ref: FacilityChanged },
    { kind: "event", ref: LeaseChanged },
    { kind: "event", ref: CarrierChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E4_4_3,"kind":"control"},{"to":E10_1_4,"kind":"control"},{"to":E5_3_3,"kind":"control"},{"to":E5_3_4,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E13_1_4,"kind":"control"},{"to":E4_4_4,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E5_4_3,"kind":"control"},{"to":E10_4_8,"kind":"control"},{"to":E13_4_3,"kind":"control"},{"to":E1_3_5,"kind":"control"},{"to":E4_4_5,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
