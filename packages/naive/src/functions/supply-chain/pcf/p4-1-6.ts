// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E4_1, E4_1_5, E4_1_5_8, E4_1_5_12, E4_1_6, E4_4_3, E4_4_3_1, E4_4_4, E4_4_5 } from "./handles.ts";
import { E10_1_4, E10_4_8 } from "../../assets/pcf/handles.ts";
import { E13_1_4, E13_4_3 } from "../../capabilities/pcf/handles.ts";
import { E5_3_2, E5_3_3, E5_3_4, E5_4_2, E5_4_3 } from "../../service-delivery/pcf/handles.ts";
import { E1_3_5 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { RequirementTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { InventoryItem } from "../../../records/types/inventory-item.record.ts";
import { Lease } from "../../../records/types/lease.record.ts";
import { ProcurementPlan } from "../../../records/types/procurement-plan.record.ts";
import { Shipment } from "../../../records/types/shipment.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CapacityUtilizationComputation = owed("capacity-utilization", "computation", "a computation with no module yet");
const DispatchAttainmentComputation = owed("dispatch-attainment", "computation", "a computation with no module yet");
const StockPositionComputation = owed("stock-position", "computation", "a computation with no module yet");
const FunctionSwitchControl = owed("function-switch", "control", "a rule the function views name, with no module yet", "function switch");
const SupplyChainAgent = owed("supply-chain-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CarrierChanged = owed("carrier-changed", "trigger", "an event with no module yet", "a carrier changes");
const DistributionPlanDrafted = owed("distribution-plan-drafted", "trigger", "an event with no module yet", "a distribution plan is drafted");
const FacilityChanged = owed("facility-changed", "trigger", "an event with no module yet", "a facility changes");
const LeaseChanged = owed("lease-changed", "trigger", "an event with no module yet", "a lease changes");

// APQC PCF 8.0, element 10226, name: "Establish distribution planning constraints"
// APQC PCF 8.0, element 10226, definition: "Instituting the constraints for planning of distribution process. Create a plan that specifies every element in the distribution process from the blueprint of the distribution centers to how and when the inventory would reach the distribution centers."
// Ours, printed from the slots below, name: "Set each requirement of any plan for storing and moving products"
// Ours, printed from the slots below, definition: "Set each requirement of any plan for storing and moving products, so that whoever makes any plan for storing and moving products, and whoever checks it, mean the same thing by done. What must hold is stated by the procurement plan record. Where it comes from is stated by the lease record, the fixed asset record, the budget record and the supplier record. What must meet it is stated by the procurement plan record. By when it must hold is stated by the procurement plan record. That it holds is shown by capacity utilization, which activity 4.1.5.12 computes and dispatch attainment, which activity 4.1.5.8 computes. It is changed or dropped only by the decision rights record. It starts when a distribution plan is drafted, a facility changes, a lease changes or a carrier changes. It reads the lease, fixed asset, budget, inventory item and supplier records. It is held to the function switch record. The supply chain agent performs it. It writes the procurement plan record."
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
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], VIEW_DRAFT),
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

// APQC PCF 8.0, element 10267, name: "Establish distribution center layout constraints"
// APQC PCF 8.0, element 10267, definition: "Instituting the constraints for creating a layout for distribution center. Consider factors such as the number of customers, demand forecasting, product groups, condition of product conservation, warehousing, and transportation management."
// Ours, printed from the slots below, name: "Set each requirement of any plan for the layout of a warehouse"
// Ours, printed from the slots below, definition: "Set each requirement of any plan for the layout of a warehouse, so that whoever makes any plan for the layout of a warehouse, and whoever checks it, mean the same thing by done. What must hold is stated by the procurement plan record. Where it comes from is stated by the fixed asset record and the lease record. What must meet it is stated by the fixed asset record and the lease record. By when it must hold is stated by the procurement plan record. That it holds is shown by capacity utilization, which activity 4.1.5.12 computes. It is changed or dropped only by the decision rights record. It starts when a distribution plan is drafted, a facility changes, a lease changes or a carrier changes. It reads the fixed asset and lease records. It is held to the function switch record. The supply chain agent performs it. It writes the procurement plan record."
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
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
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

// APQC PCF 8.0, element 10268, name: "Establish inventory management constraints"
// APQC PCF 8.0, element 10268, definition: "Determining any problems that might be faced while managing inventory. Identify problems and possible issues in managing the warehousing of the raw materials, spares, and other items of inventory. Take stock of inventory needs, and determine the exact quantity of the inventory needed in the near future."
// Ours, printed from the slots below, name: "Set each requirement of any plan for how much stock to hold and for how long"
// Ours, printed from the slots below, definition: "Set each requirement of any plan for how much stock to hold and for how long, so that whoever makes any plan for how much stock to hold and for how long, and whoever checks it, mean the same thing by done. What must hold is stated by the procurement plan record. Where it comes from is stated by the inventory item record and the budget record. What must meet it is stated by the procurement plan record. By when it must hold is stated by the procurement plan record. That it holds is shown by stock position, which activity 4.4.3.1 computes. It is changed or dropped only by the decision rights record. It starts when a distribution plan is drafted, a facility changes, a lease changes or a carrier changes. It reads the inventory item and budget records. It is held to the function switch record. The supply chain agent performs it. It writes the procurement plan record."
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
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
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

// APQC PCF 8.0, element 10269, name: "Establish transportation management constraints"
// APQC PCF 8.0, element 10269, definition: "Identifying any potential constraints while deciding on the dispatch and delivery plan from the source to the various distribution centers. Decide how the inventory will be transported , which and how many transportation means to use, what route to take, etc."
// Ours, printed from the slots below, name: "Set each requirement of any plan for the routes and vehicles that carry products"
// Ours, printed from the slots below, definition: "Set each requirement of any plan for the routes and vehicles that carry products, so that whoever makes any plan for the routes and vehicles that carry products, and whoever checks it, mean the same thing by done. What must hold is stated by the procurement plan record. Where it comes from is stated by the supplier record and the inventory item record. What must meet it is stated by the supplier record and the shipment record. By when it must hold is stated by the procurement plan record. That it holds is shown by the shipment record. It is changed or dropped only by the decision rights record. It starts when a distribution plan is drafted, a facility changes, a lease changes or a carrier changes. It reads the supplier and inventory item records. It is held to the function switch record. The supply chain agent performs it. It writes the procurement plan record."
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
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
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

// APQC PCF 8.0, element 19558, name: "Establish storage management constraints"
// APQC PCF 8.0, element 19558, definition: "Determining potential constraints for physical storage and retrieval of components or products in a storage facility within a certain timeframe. Consider factors such as the building shape, height, capacity, door locations, lift equipment, automation, etc."
// Ours, printed from the slots below, name: "Set each requirement of any plan for the space and lifting gear that stored products need"
// Ours, printed from the slots below, definition: "Set each requirement of any plan for the space and lifting gear that stored products need, so that whoever makes any plan for the space and lifting gear that stored products need, and whoever checks it, mean the same thing by done. What must hold is stated by the procurement plan record. Where it comes from is stated by the fixed asset record and the inventory item record. What must meet it is stated by the fixed asset record. By when it must hold is stated by the procurement plan record. That it holds is shown by capacity utilization, which activity 4.1.5.12 computes. It is changed or dropped only by the decision rights record. It starts when a distribution plan is drafted, a facility changes, a lease changes or a carrier changes. It reads the fixed asset and lease records. It is held to the function switch record. The supply chain agent performs it. It writes the procurement plan record."
export const e4_1_6_4: Element = {
  id: "4.1.6.4", level: 4, parent: E4_1_6,
  pcf_id: 19558,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: Lease, words: "any plan for the space and lifting gear that stored products need" }, {
    must_hold: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: FixedAsset }, { record: InventoryItem }], TEMPLATE_DRAFT),
    met_by: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
    due: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    check: proposed({ computed: CapacityUtilizationComputation, from: E4_1_5_12 }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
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
