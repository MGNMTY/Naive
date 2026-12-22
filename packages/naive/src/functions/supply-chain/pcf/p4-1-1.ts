// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E4, E4_1, E4_1_1, E4_1_1_8, E4_1_1_9, E4_1_4_1, E4_2_5_2, E4_3_1, E4_3_1_1, E4_3_2, E4_3_2_6 } from "./handles.ts";
import { E10_1_4, E10_2_4 } from "../../assets/pcf/handles.ts";
import { E13_1_4 } from "../../capabilities/pcf/handles.ts";
import { E12_4_4 } from "../../external-relationships/pcf/handles.ts";
import { E7_4_3 } from "../../human-capital/pcf/handles.ts";
import { E11_2_2 } from "../../risk-and-compliance/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CapabilityTemplate, DesignTemplate, GoalTemplate, InformationTemplate, PolicyTemplate, ProcessTemplate, StrategyTemplate } from "../../metamodel/head-nouns.ts";
import { BillOfMaterials } from "../../../records/types/bill-of-materials.record.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Forecast } from "../../../records/types/forecast.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Lot } from "../../../records/types/lot.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { ProcurementPlan } from "../../../records/types/procurement-plan.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { ProductionOrder } from "../../../records/types/production-order.record.ts";
import { Shipment } from "../../../records/types/shipment.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CapitalProgramVarianceComputation = owed("capital-program-variance", "computation", "a computation with no module yet");
const PlantModelComputation = owed("plant-model", "computation", "a computation with no module yet");
const ProductionNetworkModelComputation = owed("production-network-model", "computation", "a computation with no module yet");
const ProductionPerformanceComputation = owed("production-performance", "computation", "a computation with no module yet");
const SupplierPerformanceComputation = owed("supplier-performance", "computation", "a computation with no module yet");
const FunctionSwitchControl = owed("function-switch", "control", "a rule the function views name, with no module yet", "function switch");
const SupplyChainsOwnApprovedPoliciesControl = owed("supply-chains-own-approved-policies", "control", "a rule the function views name, with no module yet", "Supply chain's own approved policies");
const ProductionStrategy = owed("production-strategy", "record-type", "the function views name it; its schema is not built");
const QualityStandard = owed("quality-standard", "record-type", "the function views name it; its schema is not built");
const InfrastructureRequest = owed("infrastructure", "request", "a request kind with no module yet", "infrastructure");
const ProcedureRequest = owed("procedure", "request", "a request kind with no module yet", "procedure");
const SupplyChainAgent = owed("supply-chain-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const GoalChanged = owed("goal-changed", "trigger", "an event with no module yet", "a goal changes");
const IntakeFinished = owed("intake-finished", "trigger", "an event with no module yet", "the intake of a new business is finished");
const ProductLineChanged = owed("product-line-changed", "trigger", "an event with no module yet", "a product line changes");
const SupplyChainPlanningSwitchedOn = owed("supply-chain-planning-switched-on", "trigger", "an event with no module yet", "a person switches on planning and aligning supply chain resources");

// APQC PCF 8.0, element 10221, name: "Develop production and materials strategies"
// APQC PCF 8.0, element 10221, definition: "Creating strategies for production processes, as well as the process of managing materials. Define production and supply constraints. Design a blueprint of the workplace. Establish rules and regulations regarding the employees, outsourcing of services, and the expenditure to be incurred on the manufacturing capital."
// Ours, printed from the slots below, name: "Develop the strategy for how products are made and what goes into them"
// Ours, printed from the slots below, definition: "Develop the strategy for how products are made and what goes into them, so that the separate choices about how products are made and what goes into them pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the production strategy record. The approach chosen is stated by the production strategy record. What it chooses not to do is stated by the constraints record. Why it should work is stated by nothing, because no record says why this way of making products should work. Whether it works is seen from production performance, which activity 4.3.2.6 computes. It is settled, and changed, only by the decision rights record. It starts when a person switches on planning and aligning supply chain resources, a goal changes, a product line changes or the intake of a new business is finished. It reads the goal, constraints, product, budget, fixed asset and supplier records. It is held to the function switch, decision rights and Supply chain's own approved policies records. The supply chain agent performs it. It writes the production strategy and policy records. It raises a procedure request and an infrastructure request."
export const e4_1_1: Element = {
  id: "4.1.1", level: 3, parent: E4_1,
  pcf_id: 10221,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: ProductionStrategy, words: "how products are made and what goes into them" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
    approach: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
    gives_up: proposed({ record: Constraints }, TEMPLATE_DRAFT),
    grounds: proposed({ none: "no record says why this way of making products should work" }, TEMPLATE_DRAFT),
    progress: proposed({ computed: ProductionPerformanceComputation, from: E4_3_2_6 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProductionStrategy, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: ProcedureRequest, type: "stored", place: "inside" },
    { record: InfrastructureRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Product, place: "inside" },
    { record: Budget, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Supplier, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
    { ref: SupplyChainsOwnApprovedPoliciesControl, source: E4 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: SupplyChainPlanningSwitchedOn },
    { kind: "event", ref: GoalChanged },
    { kind: "event", ref: ProductLineChanged },
    { kind: "event", ref: IntakeFinished },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E10_1_4,"kind":"control"},{"to":E4_3_2,"kind":"control"},{"to":E10_2_4,"kind":"control"},{"to":E11_2_2,"kind":"control"},{"to":E13_1_4,"kind":"control"},{"to":E4_3_1,"kind":"control"},{"to":E7_4_3,"kind":"control"},{"to":E12_4_4,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10229, name: "Define manufacturing goals"
// APQC PCF 8.0, element 10229, definition: "Creating quantifiable strategic objectives for each manufacturing segment in conjunction with sales projections."
// Ours, printed from the slots below, name: "Define each goal for making products"
// Ours, printed from the slots below, definition: "Define each goal for making products, so that everyone working on making products can tell what is meant to become true, and whether it has. What is true once it is met is stated by the production strategy record. The figure that shows it is stated by production performance, which activity 4.3.2.6 computes. The date it is meant for is stated by the goal record. Who answers for it is stated by nothing, because no record names who answers for a goal for making products. The larger goal it serves is stated by the goal record. It is set, and changed, only by the decision rights record. It starts when a person switches on planning and aligning supply chain resources, a goal changes, a product line changes or the intake of a new business is finished. It reads the goal and product records. It is held to the function switch, decision rights and Supply chain's own approved policies records. The supply chain agent performs it. It writes the production strategy record."
export const e4_1_1_1: Element = {
  id: "4.1.1.1", level: 4, parent: E4_1_1,
  pcf_id: 10229,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(GoalTemplate, { of: ProductionStrategy, words: "making products" }, {
    true_when: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
    measure: proposed({ computed: ProductionPerformanceComputation, from: E4_3_2_6 }, TEMPLATE_DRAFT),
    due: proposed({ record: Goal }, TEMPLATE_DRAFT),
    owner: proposed({ none: "no record names who answers for a goal for making products" }, TEMPLATE_DRAFT),
    serves: proposed({ record: Goal }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductionStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10230, name: "Define labor and materials policies"
// APQC PCF 8.0, element 10230, definition: "Setting up internal rules and regulations regarding the employees and the materials."
// Ours, printed from the slots below, name: "Define the policy on using people and materials to make products"
// Ours, printed from the slots below, definition: "Define the policy on using people and materials to make products, so that every case of using people and materials to make products is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from nothing, because nothing yet checks how people and materials are used against this policy. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. It starts when the production strategy record is written. It reads the production strategy and constraints records. It is held to the decision rights record. The supply chain agent performs it. It writes the policy record."
export const e4_1_1_2: Element = {
  id: "4.1.1.2", level: 4, parent: E4_1_1,
  pcf_id: 10230,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PolicyTemplate, { of: Policy, words: "using people and materials to make products" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ none: "nothing yet checks how people and materials are used against this policy" }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductionStrategy, place: "inside" },
    { record: Constraints, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E4_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10231, name: "Define outsourcing policies"
// APQC PCF 8.0, element 10231, definition: "Creating rules and regulations regarding contracting out of a business process to another party in order to reduce costs."
// Ours, printed from the slots below, name: "Define the policy on having other companies make, store or deliver products"
// Ours, printed from the slots below, definition: "Define the policy on having other companies make, store or deliver products, so that every case of having other companies make, store or deliver products is decided the same way, without asking each time. The rules are stated by the policy record and the production strategy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from the production order record and the shipment record. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. It starts when a person switches on planning and aligning supply chain resources, a goal changes, a product line changes or the intake of a new business is finished. It reads the product, supplier and constraints records. It is held to the decision rights record. The supply chain agent performs it. It writes the policy and production strategy records."
export const e4_1_1_3: Element = {
  id: "4.1.1.3", level: 4, parent: E4_1_1,
  pcf_id: 10231,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PolicyTemplate, { of: Supplier, words: "having other companies make, store or deliver products" }, {
    rules: proposed([{ record: Policy }, { record: ProductionStrategy }], TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed([{ record: ProductionOrder }, { record: Shipment }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Policy, type: "stored", place: "inside" },
    { record: ProductionStrategy, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Constraints, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E4_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10232, name: "Define capital expense policies"
// APQC PCF 8.0, element 10232, definition: "Designing rules and regulations pertaining to the expenditure incurred in acquiring or upgrading the existing stock of manufacturing capital."
// Ours, printed from the slots below, name: "Define the policy on spending on the equipment and buildings used to make products"
// Ours, printed from the slots below, definition: "Define the policy on spending on the equipment and buildings used to make products, so that every case of spending on the equipment and buildings used to make products is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record and the budget record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from capital program variance, which activity 10.2.1.2 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. It starts when a person switches on planning and aligning supply chain resources, a goal changes, a product line changes or the intake of a new business is finished. It reads the budget and fixed asset records. It is held to the decision rights record. The supply chain agent performs it. It writes the policy record."
export const e4_1_1_4: Element = {
  id: "4.1.1.4", level: 4, parent: E4_1_1,
  pcf_id: 10232,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PolicyTemplate, { of: FixedAsset, words: "spending on the equipment and buildings used to make products" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed([{ record: Policy }, { record: Budget }], TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: CapitalProgramVarianceComputation }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Budget, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E4_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10233, name: "Define capacities"
// APQC PCF 8.0, element 10233, definition: "Outlining the manufacturing and processing capacities of the organization. Delineate the capabilities required for optimizing output with available resources. Analyze capabilities possessed by the organization concerning the raw materials required and the process necessitated for producing finished products."
// Ours, printed from the slots below, name: "Define the capability for making enough products to meet demand"
// Ours, printed from the slots below, definition: "Define the capability for making enough products to meet demand, so that the business can do what making enough products to meet demand asks of it when it is needed. What it lets the business do is stated by the production strategy record. How well it can do it today is stated by the production strategy record. How well it needs to is stated by the forecast record. It rests on the fixed asset record and the supplier record. What the shortfall costs is stated by nothing, because no record says what it costs when too little can be made. Who answers for it is stated by nothing, because no record names who answers for how much can be made. It starts when a person switches on planning and aligning supply chain resources, a goal changes, a product line changes or the intake of a new business is finished. It reads the production strategy, product and fixed asset records. It is held to the Supply chain's own approved policies record. The supply chain agent performs it. It writes the production strategy record."
export const e4_1_1_5: Element = {
  id: "4.1.1.5", level: 4, parent: E4_1_1,
  pcf_id: 10233,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.66), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CapabilityTemplate, { of: ProductionStrategy, words: "making enough products to meet demand" }, {
    does: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
    level: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
    needed: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    rests_on: proposed([{ record: FixedAsset }, { record: Supplier }], TEMPLATE_DRAFT),
    shortfall: proposed({ none: "no record says what it costs when too little can be made" }, TEMPLATE_DRAFT),
    owner: proposed({ none: "no record names who answers for how much can be made" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductionStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductionStrategy, place: "inside" },
    { record: Product, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SupplyChainsOwnApprovedPoliciesControl, source: E4_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10234, name: "Define production network and supply constraints"
// APQC PCF 8.0, element 10234, definition: "Defining limitations in the ability of the organization's supply chain to deliver a new stock, and creating a network of production stakeholders. Frame and manage relationships within the flow of manufacturing and processing operations. Identify probable supply issues."
// Ours, printed from the slots below, name: "Define the design of the network of sites and suppliers that make the products"
// Ours, printed from the slots below, definition: "Define the design of the network of sites and suppliers that make the products, so that whoever makes the network of sites and suppliers that make the products knows what to make, and it does what it is for once made. What it must do is stated by the production strategy record. Its parts, and how they fit, are stated by the production strategy record and the supplier record. How it behaves in use is stated by production network model, which activity 4.1.4.1 computes. What it must stay within is stated by the constraints record. Why this was chosen is stated by nothing, because no record says why this network was chosen over another. That it works is shown by production performance, which activity 4.3.2.6 computes. It is approved only by the decision rights record. Its other object is the information about how much suppliers can deliver and how soon, so that anyone who may see it can rely on what is on record about how much suppliers can deliver and how soon. What it says is stated by the production strategy record. Where it comes from is stated by the supplier record. What it is used for is stated by the procurement plan record. That it is right is shown by supplier performance, which activity 4.2.5.2 computes. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because no rule for keeping or deleting it is written yet. It starts when a person switches on planning and aligning supply chain resources, a goal changes, a product line changes or the intake of a new business is finished. It reads the production strategy, supplier and constraints records. It is held to the Supply chain's own approved policies record. The supply chain agent performs it. It writes the production strategy record."
export const e4_1_1_6: Element = {
  id: "4.1.1.6", level: 4, parent: E4_1_1,
  pcf_id: 10234,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.6), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(DesignTemplate, { of: ProductionStrategy, words: "the network of sites and suppliers that make the products" }, {
    does: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
    made_of: proposed([{ record: ProductionStrategy }, { record: Supplier }], TEMPLATE_DRAFT),
    behaves: proposed({ computed: ProductionNetworkModelComputation, from: E4_1_4_1 }, TEMPLATE_DRAFT),
    limits: proposed({ record: Constraints }, TEMPLATE_DRAFT),
    why: proposed({ none: "no record says why this network was chosen over another" }, TEMPLATE_DRAFT),
    shown_by: proposed({ computed: ProductionPerformanceComputation, from: E4_3_2_6 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(InformationTemplate, { of: Supplier, words: "how much suppliers can deliver and how soon" }, {
      holds: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
      source: proposed({ record: Supplier }, TEMPLATE_DRAFT),
      used_for: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
      correct: proposed({ computed: SupplierPerformanceComputation, from: E4_2_5_2 }, TEMPLATE_DRAFT),
      access: proposed({ record: Permission }, TEMPLATE_DRAFT),
      kept_until: proposed({ none: "no rule for keeping or deleting it is written yet" }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductionStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductionStrategy, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Constraints, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SupplyChainsOwnApprovedPoliciesControl, source: E4_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 14193, name: "Define production process"
// APQC PCF 8.0, element 14193, definition: "Outlining the scheme of processing inventory into finished products/services. This includes the use of raw materials, machinery, skill sets, and knowledge to create new offerings."
// Ours, printed from the slots below, name: "Define the process for turning materials into finished products"
// Ours, printed from the slots below, definition: "Define the process for turning materials into finished products, so that turning materials into finished products comes out the same way each time, whoever does the work. What starts it is stated by the production order record. What it takes in is stated by the bill of materials record and the fixed asset record. The steps are stated by the production strategy record. The rules it is held to are stated by the quality standard record and the policy record. What comes out is stated by the lot record. Whether it goes right is seen from production performance, which activity 4.3.2.6 computes. Who answers for it is stated by nothing, because no record names one person who answers for how products are made. It starts when a person switches on planning and aligning supply chain resources, a goal changes, a product line changes or the intake of a new business is finished. It reads the production strategy, product and fixed asset records. It is held to the Supply chain's own approved policies record. The supply chain agent performs it. It writes the production strategy record."
export const e4_1_1_7: Element = {
  id: "4.1.1.7", level: 4, parent: E4_1_1,
  pcf_id: 14193,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProcessTemplate, { of: Product, words: "turning materials into finished products" }, {
    start: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    uses: proposed([{ record: BillOfMaterials }, { record: FixedAsset }], TEMPLATE_DRAFT),
    steps: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
    rules: proposed([{ record: QualityStandard }, { record: Policy }], TEMPLATE_DRAFT),
    result: proposed({ record: Lot }, TEMPLATE_DRAFT),
    watched: proposed({ computed: ProductionPerformanceComputation, from: E4_3_2_6 }, TEMPLATE_DRAFT),
    owner: proposed({ none: "no record names one person who answers for how products are made" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductionStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductionStrategy, place: "inside" },
    { record: Product, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SupplyChainsOwnApprovedPoliciesControl, source: E4_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19551, name: "Define standard operating procedures"
// APQC PCF 8.0, element 19551, definition: "Establishing or prescribing methods to be followed routinely for the performance of designated operations or in designated situations. This may include step-by- step instructions to help workers carry out complex routine operations. The goal is to improve efficiency, quality, and uniformity of performance, while reducing miscommunication, failure, or rework."
// Ours, printed from the slots below, name: "Define the process for each routine job in making products"
// Ours, printed from the slots below, definition: "Define the process for each routine job in making products, so that each routine job in making products comes out the same way each time, whoever does the work. What starts it is stated by the process record. What it takes in is stated by the process record. The steps are stated by a procedure request that activity 4.1.1.8 raises and the process record. The rules it is held to are stated by the process record. What comes out is stated by the process record. Whether it goes right is seen from the process record. Who answers for it is stated by the process record. It starts when the production strategy record is written. It reads the production strategy record. It is held to the function switch, decision rights and Supply chain's own approved policies records. The supply chain agent performs it. It raises a procedure request."
export const e4_1_1_8: Element = {
  id: "4.1.1.8", level: 4, parent: E4_1_1,
  pcf_id: 19551,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProcessTemplate, { of: Process, words: "each routine job in making products" }, {
    start: proposed({ record: Process }, TEMPLATE_DRAFT),
    uses: proposed({ record: Process }, TEMPLATE_DRAFT),
    steps: proposed([{ request: ProcedureRequest, raised_by: E4_1_1_8 }, { record: Process }], TEMPLATE_DRAFT),
    rules: proposed({ record: Process }, TEMPLATE_DRAFT),
    result: proposed({ record: Process }, TEMPLATE_DRAFT),
    watched: proposed({ record: Process }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcedureRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ProductionStrategy, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 14194, name: "Define production workplace layout and infrastructure"
// APQC PCF 8.0, element 14194, definition: "Determining the floor plans for the processing facility that is meant for delivering finished products/services. Identify the totality of infrastructure needed for using this space in the manufacturing process, including machinery, factory floors, offices, and furniture."
// Ours, printed from the slots below, name: "Define the design of the workplace where products are made"
// Ours, printed from the slots below, definition: "Define the design of the workplace where products are made, so that whoever makes the workplace where products are made knows what to make, and it does what it is for once made. What it must do is stated by the production strategy record. Its parts, and how they fit, are stated by the production strategy record, the fixed asset record and an infrastructure request that activity 4.1.1.9 raises. How it behaves in use is stated by plant model, which activity 4.3.1.1 computes. What it must stay within is stated by the budget record and the obligation record. Why this was chosen is stated by nothing, because no record says why this workplace was chosen over another. That it works is shown by production performance, which activity 4.3.2.6 computes. It is approved only by the decision rights record. It starts when a person switches on planning and aligning supply chain resources, a goal changes, a product line changes or the intake of a new business is finished. It reads the production strategy and fixed asset records. It is held to the Supply chain's own approved policies record. The supply chain agent performs it. It writes the production strategy record. It raises an infrastructure request."
export const e4_1_1_9: Element = {
  id: "4.1.1.9", level: 4, parent: E4_1_1,
  pcf_id: 14194,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.57), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(DesignTemplate, { of: FixedAsset, words: "the workplace where products are made" }, {
    does: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
    made_of: proposed([{ record: ProductionStrategy }, { record: FixedAsset }, { request: InfrastructureRequest, raised_by: E4_1_1_9 }], TEMPLATE_DRAFT),
    behaves: proposed({ computed: PlantModelComputation, from: E4_3_1_1 }, TEMPLATE_DRAFT),
    limits: proposed([{ record: Budget }, { record: Obligation }], TEMPLATE_DRAFT),
    why: proposed({ none: "no record says why this workplace was chosen over another" }, TEMPLATE_DRAFT),
    shown_by: proposed({ computed: ProductionPerformanceComputation, from: E4_3_2_6 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProductionStrategy, type: "stored", place: "inside" },
    { record: InfrastructureRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductionStrategy, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SupplyChainsOwnApprovedPoliciesControl, source: E4_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
