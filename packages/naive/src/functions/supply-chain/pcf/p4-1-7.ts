// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E4_1, E4_1_5_8, E4_1_5_11, E4_1_5_12, E4_1_7, E4_1_7_2, E4_2_5_2, E4_4_1, E4_4_3, E4_4_3_3, E4_4_4, E4_4_4_2 } from "./handles.ts";
import { E10_1_4, E10_4_8 } from "../../assets/pcf/handles.ts";
import { E13_1_4 } from "../../capabilities/pcf/handles.ts";
import { E8_7_3 } from "../../it/pcf/handles.ts";
import { E3_2_5, E3_5_5 } from "../../marketing-and-sales/pcf/handles.ts";
import { E2_3_3 } from "../../products/pcf/handles.ts";
import { E5_3_2, E5_3_3, E5_4_2, E5_4_3 } from "../../service-delivery/pcf/handles.ts";
import { E1_3_5 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { DecisionTemplate, PolicyTemplate, RelationshipTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { InventoryItem } from "../../../records/types/inventory-item.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { ProcurementPlan } from "../../../records/types/procurement-plan.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { Shipment } from "../../../records/types/shipment.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CapacityUtilizationComputation = owed("capacity-utilization", "computation", "a computation with no module yet");
const CarrierPerformanceComputation = owed("carrier-performance", "computation", "a computation with no module yet");
const DispatchAttainmentComputation = owed("dispatch-attainment", "computation", "a computation with no module yet");
const LandedCostComputation = owed("landed-cost", "computation", "a computation with no module yet");
const ProductAvailabilityComputation = owed("product-availability", "computation", "a computation with no module yet");
const SupplierPerformanceComputation = owed("supplier-performance", "computation", "a computation with no module yet");
const FunctionSwitchControl = owed("function-switch", "control", "a rule the function views name, with no module yet", "function switch");
const DistributionNetworkDecision = owed("distribution-network", "decision", "a decision kind with no module yet", "distribution network");
const CapacityUtilization = owed("capacity-utilization", "record-type", "a derived record type with no module yet");
const DispatchAttainment = owed("dispatch-attainment", "record-type", "a derived record type with no module yet");
const LandedCost = owed("landed-cost", "record-type", "a derived record type with no module yet");
const SupplierContract = owed("supplier-contract", "record-type", "the function views name it; its schema is not built");
const SourcingRelationshipRequest = owed("sourcing-relationship", "request", "a request kind with no module yet", "sourcing relationship");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const SupplyChainAgent = owed("supply-chain-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CapacityUtilizationCrossedLine = owed("capacity-utilization-crossed-line", "trigger", "an event with no module yet", "capacity utilization crosses a line");
const DispatchAttainmentCrossedLine = owed("dispatch-attainment-crossed-line", "trigger", "an event with no module yet", "dispatch plan attainment crosses a line");
const DistributionPlanReviewDue = owed("distribution-plan-review-due", "trigger", "a schedule with no module yet", "the review date on the distribution plan arrives");
const LandedCostCrossedLine = owed("landed-cost-crossed-line", "trigger", "an event with no module yet", "landed cost crosses a line");

// APQC PCF 8.0, element 10227, name: "Review distribution planning policies"
// APQC PCF 8.0, element 10227, definition: "Revisiting and refurbishing the policies for planning the distribution process. Asses the distribution strategies, including how the products are to be made available and sent to different distributors. Set guidelines regarding relationships between the sources and the distribution centers."
// Ours, printed from the slots below, name: "Review the policy on where products are stored and how they reach customers"
// Ours, printed from the slots below, definition: "Review the policy on where products are stored and how they reach customers, so that every case of where products are stored and how they reach customers is decided the same way, without asking each time. The rules are stated by the policy record and the distribution network decision. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record and the procurement plan record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from dispatch attainment, which activity 4.1.5.8 computes, landed cost, which activity 4.1.5.11 computes and capacity utilization, which activity 4.1.5.12 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by the procurement plan record and the policy record. It starts when the review date on the distribution plan arrives, dispatch plan attainment crosses a line, landed cost crosses a line or capacity utilization crosses a line. It reads the procurement plan, dispatch attainment, landed cost, capacity utilization and supplier records. It is held to the function switch and decision rights records. The supply chain agent performs it. It writes the policy record. It records the distribution network decision. It raises a sourcing relationship request."
export const e4_1_7: Element = {
  id: "4.1.7", level: 3, parent: E4_1,
  pcf_id: 10227,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PolicyTemplate, { of: ProcurementPlan, words: "where products are stored and how they reach customers" }, {
    rules: proposed([{ record: Policy }, { decision: DistributionNetworkDecision }], TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed([{ record: Policy }, { record: ProcurementPlan }], TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed([{ computed: DispatchAttainmentComputation, from: E4_1_5_8 }, { computed: LandedCostComputation, from: E4_1_5_11 }, { computed: CapacityUtilizationComputation, from: E4_1_5_12 }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed([{ record: ProcurementPlan }, { record: Policy }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: DistributionNetworkDecision, type: "stored", place: "inside" },
    { record: SourcingRelationshipRequest, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: DispatchAttainment, place: "inside" },
    { record: LandedCost, place: "inside" },
    { record: CapacityUtilization, place: "inside" },
    { record: Supplier, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: DistributionPlanReviewDue },
    { kind: "event", ref: DispatchAttainmentCrossedLine },
    { kind: "event", ref: LandedCostCrossedLine },
    { kind: "event", ref: CapacityUtilizationCrossedLine },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E4_4_3,"kind":"control"},{"to":E4_4_4,"kind":"control"},{"to":E1_3_5,"kind":"control"},{"to":E3_2_5,"kind":"control"},{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E5_4_3,"kind":"control"},{"to":E10_1_4,"kind":"control"},{"to":E13_1_4,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E8_7_3,"kind":"control"},{"to":E10_4_8,"kind":"control"},{"to":E2_3_3,"kind":"control"},{"to":E3_5_5,"kind":"control"},{"to":E4_4_1,"kind":"control"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 10264, name: "Review distribution network"
// APQC PCF 8.0, element 10264, definition: "Evaluating the system that defines how the products/inventory would reach from the source (i.e., manufacturer) to the destination (i.e., retailer/distributer)."
// Ours, printed from the slots below, name: "Review the decision about which warehouses, routes and carriers to keep using"
// Ours, printed from the slots below, definition: "Review the decision about which warehouses, routes and carriers to keep using, so that the choice about which warehouses, routes and carriers to keep using is made once, by the one who may make it, for reasons that can be read later. The question is stated by the distribution network decision. What could be chosen is stated by the distribution network decision. The options are judged by dispatch attainment, which activity 4.1.5.8 computes, landed cost, which activity 4.1.5.11 computes and capacity utilization, which activity 4.1.5.12 computes. What is known about each option is stated by the procurement plan record and the supplier record. Who may decide is stated by the decision rights record. What follows from it is stated by a sourcing relationship request that activity 4.1.7.2 raises and the policy record. It starts when the review date on the distribution plan arrives, dispatch plan attainment crosses a line, landed cost crosses a line or capacity utilization crosses a line. It reads the procurement plan, dispatch attainment, landed cost and capacity utilization records. It is held to the decision rights record. The founder performs it. It records the distribution network decision."
export const e4_1_7_1: Element = {
  id: "4.1.7.1", level: 4, parent: E4_1_7,
  pcf_id: 10264,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(DecisionTemplate, { of: Shipment, words: "which warehouses, routes and carriers to keep using" }, {
    question: proposed({ decision: DistributionNetworkDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: DistributionNetworkDecision }, TEMPLATE_DRAFT),
    criteria: proposed([{ computed: DispatchAttainmentComputation, from: E4_1_5_8 }, { computed: LandedCostComputation, from: E4_1_5_11 }, { computed: CapacityUtilizationComputation, from: E4_1_5_12 }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: ProcurementPlan }, { record: Supplier }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ request: SourcingRelationshipRequest, raised_by: E4_1_7_2 }, { record: Policy }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DistributionNetworkDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: DispatchAttainment, place: "inside" },
    { record: LandedCost, place: "inside" },
    { record: CapacityUtilization, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E4_1_7 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10265, name: "Establish sourcing relationships"
// APQC PCF 8.0, element 10265, definition: "Establishing relationships with transportation/distribution sources in order to ensure an effective distribution network and strategy. Screen and evaluate various sources available to pick out the best among them."
// Ours, printed from the slots below, name: "Start the relationship with each new carrier or warehouse"
// Ours, printed from the slots below, definition: "Start the relationship with each new carrier or warehouse, so that each new carrier or warehouse and the business both keep getting what they stay for. The other side is stated by the supplier record. What the business gets from it is stated by a sourcing relationship request that activity 4.1.7.2 raises. What the business owes them is stated by the supplier contract record. Who speaks to them, and how often, is stated by nothing, because the supplier record names no person to speak to. What has passed between them is stated by the purchase order record and the shipment record. How it stands now is seen from supplier performance, which activity 4.2.5.2 computes and carrier performance, which activity 4.4.4.2 computes. It starts when the distribution network decision is taken. It reads the distribution network and supplier records. It is held to the function switch and decision rights records. The supply chain agent performs it. It raises a sourcing relationship request."
export const e4_1_7_2: Element = {
  id: "4.1.7.2", level: 4, parent: E4_1_7,
  pcf_id: 10265,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.52), content: proposed("start", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RelationshipTemplate, { of: Supplier, words: "each new carrier or warehouse" }, {
    party: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    gives: proposed({ request: SourcingRelationshipRequest, raised_by: E4_1_7_2 }, TEMPLATE_DRAFT),
    owed: proposed({ record: SupplierContract }, TEMPLATE_DRAFT),
    contact: proposed({ none: "the supplier record names no person to speak to" }, TEMPLATE_DRAFT),
    history: proposed([{ record: PurchaseOrder }, { record: Shipment }], TEMPLATE_DRAFT),
    health: proposed([{ computed: SupplierPerformanceComputation, from: E4_2_5_2 }, { computed: CarrierPerformanceComputation, from: E4_4_4_2 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SourcingRelationshipRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: DistributionNetworkDecision, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure an effective distribution network", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10266, name: "Establish dynamic deployment policies"
// APQC PCF 8.0, element 10266, definition: "Creating strategic guidelines on the availability of the products at all the distribution centers. Create a dynamic network to ensure availability at all times, even in cases of defaults."
// Ours, printed from the slots below, name: "Set the policy on moving stock between places when demand shifts or a place runs out"
// Ours, printed from the slots below, definition: "Set the policy on moving stock between places when demand shifts or a place runs out, so that every case of moving stock between places when demand shifts or a place runs out is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from dispatch attainment, which activity 4.1.5.8 computes and product availability, which activity 4.4.3.3 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. It starts when the distribution network decision is taken. It reads the distribution network and dispatch attainment records. It is held to the decision rights record. The supply chain agent performs it. It writes the policy record."
export const e4_1_7_3: Element = {
  id: "4.1.7.3", level: 4, parent: E4_1_7,
  pcf_id: 10266,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: InventoryItem, words: "moving stock between places when demand shifts or a place runs out" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed([{ computed: DispatchAttainmentComputation, from: E4_1_5_8 }, { computed: ProductAvailabilityComputation, from: E4_4_3_3 }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: DistributionNetworkDecision, place: "inside" },
    { record: DispatchAttainment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E4_1_7 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure availability at all times", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
