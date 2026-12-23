// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E4, E4_1, E4_1_3, E4_1_3_4, E4_2_1_3, E4_2_5_2, E4_4_3_1 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CapabilityTemplate, InformationTemplate, PlanTemplate, PolicyTemplate, RequirementTemplate, ResourceTemplate } from "../../metamodel/head-nouns.ts";
import { BillOfMaterials } from "../../../records/types/bill-of-materials.record.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Forecast } from "../../../records/types/forecast.record.ts";
import { Inspection } from "../../../records/types/inspection.record.ts";
import { InventoryItem } from "../../../records/types/inventory-item.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { ProcurementPlan } from "../../../records/types/procurement-plan.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const StockPositionComputation = owed("stock-position", "computation", "a computation with no module yet");
const SupplierPerformanceComputation = owed("supplier-performance", "computation", "a computation with no module yet");
const FunctionSwitchControl = owed("function-switch", "control", "a rule the function views name, with no module yet", "function switch");
const LaborAndMaterialsPolicyControl = owed("labor-and-materials-policy", "control", "a rule the function views name, with no module yet", "labor and materials policy");
const ProductionStrategy = owed("production-strategy", "record-type", "the function views name it; its schema is not built");
const StockPosition = owed("stock-position", "record-type", "a derived record type with no module yet");
const SupplierContract = owed("supplier-contract", "record-type", "the function views name it; its schema is not built");
const BillOfMaterialsRevisionRequest = owed("bill-of-materials-revision", "request", "a request kind with no module yet", "bill of materials revision");
const ContingencyPlanRequest = owed("contingency-plan", "request", "a request kind with no module yet", "contingency plan");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const SupplyChainAgent = owed("supply-chain-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const BillOfMaterialsChanged = owed("bill-of-materials-changed", "trigger", "an event with no module yet", "a bill of materials changes");
const DemandForecastRecorded = owed("demand-forecast-recorded", "trigger", "an event with no module yet", "a demand forecast is recorded");
const SupplierCapacityChanged = owed("supplier-capacity-changed", "trigger", "an event with no module yet", "a supplier's capacity changes");

// APQC PCF 8.0, element 10223, name: "Create materials plan"
// APQC PCF 8.0, element 10223, definition: "Developing a scheme that allows for advance planning for the availability of raw materials and spares. Start with an unconstrained plan, and refine based on supply chain realities by identifying critical materials required for production, checking material specifications, and collaborating with all vendors over the supply."
// Ours, printed from the slots below, name: "Create the plan for the materials that products are made from"
// Ours, printed from the slots below, definition: "Create the plan for the materials that products are made from, so that those who work on the materials that products are made from reach one result by a date, and each knows their part. The result it is meant to reach is stated by the forecast record. The work that gets there is stated by the procurement plan record. Who does each part is stated by the procurement plan record. By when each part is done is stated by the procurement plan record. The money and hours it may use are stated by the procurement plan record and the budget record. What it takes for granted is stated by the forecast record and the supplier record. Whether it is on course is seen from stock position, which activity 4.4.3.1 computes and the purchase order record. It is approved only by the decision rights record. It starts when a demand forecast is recorded, a bill of materials changes or a supplier's capacity changes. It reads the forecast, product, production strategy, supplier, supplier contract, purchase order, stock position and bill of materials records. It is held to the function switch and labor and materials policy records. The supply chain agent performs it. It writes the procurement plan, inventory item and production strategy records. It raises a request to bill of materials revision."
export const e4_1_3: Element = {
  id: "4.1.3", level: 3, parent: E4_1,
  pcf_id: 10223,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PlanTemplate, { of: BillOfMaterials, words: "the materials that products are made from" }, {
    result: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    work: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    who: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    cost: proposed([{ record: ProcurementPlan }, { record: Budget }], TEMPLATE_DRAFT),
    assumptions: proposed([{ record: Forecast }, { record: Supplier }], TEMPLATE_DRAFT),
    progress: proposed([{ computed: StockPositionComputation, from: E4_4_3_1 }, { record: PurchaseOrder }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProcurementPlan, type: "stored", place: "inside" },
    { record: InventoryItem, type: "stored", place: "inside" },
    { record: ProductionStrategy, type: "stored", place: "inside" },
    { record: BillOfMaterialsRevisionRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Forecast, place: "inside" },
    { record: Product, place: "inside" },
    { record: ProductionStrategy, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: SupplierContract, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: StockPosition, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: LaborAndMaterialsPolicyControl, source: E4 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: DemandForecastRecorded },
    { kind: "event", ref: BillOfMaterialsChanged },
    { kind: "event", ref: SupplierCapacityChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10242, name: "Create unconstrained plan"
// APQC PCF 8.0, element 10242, definition: "Developing a plan for raw materials and other inventory items in order to meet market demand. Ensure the availability of all inventory items such as raw materials and spares. Create a blueprint in line with Define labor and materials policies [10230]."
// Ours, printed from the slots below, name: "Create the plan for the materials that demand would need if supply had no limit"
// Ours, printed from the slots below, definition: "Create the plan for the materials that demand would need if supply had no limit, so that those who work on the materials that demand would need if supply had no limit reach one result by a date, and each knows their part. The result it is meant to reach is stated by the forecast record. The work that gets there is stated by the bill of materials record and the procurement plan record. Who does each part is stated by the procurement plan record. By when each part is done is stated by the procurement plan record. The money and hours it may use are stated by the bill of materials record. What it takes for granted is stated by the forecast record. Whether it is on course is seen from nothing, because it is replaced by the plan that fits real supply before anything is bought. It is approved by nothing, because a person approves only the plan that fits real supply. It starts when a demand forecast is recorded, a bill of materials changes or a supplier's capacity changes. It reads the forecast and bill of materials records. It is held to the labor and materials policy record. The supply chain agent performs it. It writes the procurement plan record."
export const e4_1_3_1: Element = {
  id: "4.1.3.1", level: 4, parent: E4_1_3,
  pcf_id: 10242,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PlanTemplate, { of: Forecast, words: "the materials that demand would need if supply had no limit" }, {
    result: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    work: proposed([{ record: BillOfMaterials }, { record: ProcurementPlan }], TEMPLATE_DRAFT),
    who: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    cost: proposed({ record: BillOfMaterials }, TEMPLATE_DRAFT),
    assumptions: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    progress: proposed({ none: "it is replaced by the plan that fits real supply before anything is bought" }, TEMPLATE_DRAFT),
    settled_by: proposed({ none: "a person approves only the plan that fits real supply" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Forecast, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: LaborAndMaterialsPolicyControl, source: E4_1_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet market demand", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10243, name: "Collaborate with supplier and contract manufacturers"
// APQC PCF 8.0, element 10243, definition: "Collaborating with vendors and contractual manufacturers with the objective of ensuring a continual supply of raw materials and spares. Leverage long-term connections/relationships with various suppliers, and cultivate new ones. Track the activities of all vendors. Receive regular updates to prepare for any fluctuations in supply."
// Ours, printed from the slots below, name: "Gather the information about what suppliers and contract manufacturers promise to deliver, and when"
// Ours, printed from the slots below, definition: "Gather the information about what suppliers and contract manufacturers promise to deliver, and when, so that anyone who may see it can rely on what is on record about what suppliers and contract manufacturers promise to deliver, and when. What it says is stated by the procurement plan record. Where it comes from is stated by the supplier record and the supplier contract record. What it is used for is stated by the procurement plan record. That it is right is shown by supplier performance, which activity 4.2.5.2 computes. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because no rule for keeping or deleting it is written yet. It starts when a demand forecast is recorded, a bill of materials changes or a supplier's capacity changes. It reads the procurement plan, supplier and supplier contract records. It is held to the function switch and labor and materials policy records. The founder performs it. It writes the procurement plan record."
export const e4_1_3_2: Element = {
  id: "4.1.3.2", level: 4, parent: E4_1_3,
  pcf_id: 10243,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: SupplierContract, words: "what suppliers and contract manufacturers promise to deliver, and when" }, {
    holds: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    source: proposed([{ record: Supplier }, { record: SupplierContract }], TEMPLATE_DRAFT),
    used_for: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    correct: proposed({ computed: SupplierPerformanceComputation, from: E4_2_5_2 }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no rule for keeping or deleting it is written yet" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: SupplierContract, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to prepare for any fluctuations in supply", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10244, name: "Identify critical materials and supplier capacity"
// APQC PCF 8.0, element 10244, definition: "Identifying principal materials needed for the manufacturing process and the levels of supply that may be ensured for them. Determine the essential and crucial inventory items required for the smooth functioning of all manufacturing processes. Estimate the average, peak, and baseline capacities of various vendors and suppliers. Establish the capability of individual suppliers from the market and the vendors."
// Ours, printed from the slots below, name: "Identify the resources for production that stops when a key material runs out"
// Ours, printed from the slots below, definition: "Identify the resources for production that stops when a key material runs out, so that the work of production that stops when a key material runs out is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by the procurement plan record and the bill of materials record. What is there is stated by stock position, which activity 4.4.3.1 computes. When it is needed is stated by the procurement plan record. Where it comes from is stated by the supplier record. What it costs is stated by the bill of materials record. What happens when there is not enough is stated by a contingency plan request that activity 4.2.1.3 raises. Its other object is the capability for supplying the key materials, so that the business can do what supplying the key materials asks of it when it is needed. What it lets the business do is stated by the supplier record. How well it can do it today is stated by the procurement plan record. How well it needs to is stated by the procurement plan record. It rests on the supplier record. What the shortfall costs is stated by nothing, because no record says what it costs when a supplier delivers too little. Who answers for it is stated by the procurement plan record. It starts when a demand forecast is recorded, a bill of materials changes or a supplier's capacity changes. It reads the procurement plan, bill of materials and supplier records. It is held to the function switch and labor and materials policy records. The supply chain agent performs it. It writes the procurement plan record."
export const e4_1_3_3: Element = {
  id: "4.1.3.3", level: 4, parent: E4_1_3,
  pcf_id: 10244,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.44), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ResourceTemplate, { of: BillOfMaterials, words: "production that stops when a key material runs out" }, {
    what: proposed([{ record: ProcurementPlan }, { record: BillOfMaterials }], TEMPLATE_DRAFT),
    have: proposed({ computed: StockPositionComputation, from: E4_4_3_1 }, TEMPLATE_DRAFT),
    when: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    from: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    cost: proposed({ record: BillOfMaterials }, TEMPLATE_DRAFT),
    short: proposed({ request: ContingencyPlanRequest, raised_by: E4_2_1_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(CapabilityTemplate, { of: Supplier, words: "supplying the key materials" }, {
      does: proposed({ record: Supplier }, TEMPLATE_DRAFT),
      level: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
      needed: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
      rests_on: proposed({ record: Supplier }, TEMPLATE_DRAFT),
      shortfall: proposed({ none: "no record says what it costs when a supplier delivers too little" }, TEMPLATE_DRAFT),
      owner: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10245, name: "Monitor material specifications"
// APQC PCF 8.0, element 10245, definition: "Observing and surveying all inventory items in order to check for the veracity of their specifications. Monitor various attributes and characteristics for respective inventory items such as density, volume, and size, as well as contextualized specifications particular to the respective materials."
// Ours, printed from the slots below, name: "Monitor each requirement of each material that goes into a product"
// Ours, printed from the slots below, definition: "Monitor each requirement of each material that goes into a product, so that whoever makes each material that goes into a product, and whoever checks it, mean the same thing by done. What must hold is stated by the inventory item record. Where it comes from is stated by the product record. What must meet it is stated by the bill of materials record. By when it must hold is stated by the bill of materials record. That it holds is shown by the inspection record. It is changed or dropped only by a request to bill of materials revision that activity 4.1.3.4 raises. It starts when a demand forecast is recorded, a bill of materials changes or a supplier's capacity changes. It reads the inventory item, product and bill of materials records. It is held to the function switch and labor and materials policy records. The supply chain agent performs it. It writes the inventory item record. It raises a request to bill of materials revision."
export const e4_1_3_4: Element = {
  id: "4.1.3.4", level: 4, parent: E4_1_3,
  pcf_id: 10245,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: InventoryItem, words: "each material that goes into a product" }, {
    must_hold: proposed({ record: InventoryItem }, TEMPLATE_DRAFT),
    asked_by: proposed({ record: Product }, TEMPLATE_DRAFT),
    met_by: proposed({ record: BillOfMaterials }, TEMPLATE_DRAFT),
    due: proposed({ record: BillOfMaterials }, TEMPLATE_DRAFT),
    check: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    changed_by: proposed({ request: BillOfMaterialsRevisionRequest, raised_by: E4_1_3_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: InventoryItem, type: "stored", place: "inside" },
    { record: BillOfMaterialsRevisionRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: InventoryItem, place: "inside" },
    { record: Product, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("check for the veracity of their specifications", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10246, name: "Generate constrained plan"
// APQC PCF 8.0, element 10246, definition: "Generating a bounded plan that takes stock of the actual supply chain scenario. Take stock of all information collected while creating an inventory supply plan."
// Ours, printed from the slots below, name: "Create the plan for the materials that can really be had in time"
// Ours, printed from the slots below, definition: "Create the plan for the materials that can really be had in time, so that those who work on the materials that can really be had in time reach one result by a date, and each knows their part. The result it is meant to reach is stated by the forecast record. The work that gets there is stated by the procurement plan record. Who does each part is stated by the procurement plan record. By when each part is done is stated by the procurement plan record. The money and hours it may use are stated by the procurement plan record and the budget record. What it takes for granted is stated by the production strategy record and the purchase order record. Whether it is on course is seen from stock position, which activity 4.4.3.1 computes and the purchase order record. It is approved only by the decision rights record. It starts when a demand forecast is recorded, a bill of materials changes or a supplier's capacity changes. It reads the procurement plan, production strategy, stock position and purchase order records. It is held to the labor and materials policy record. The supply chain agent performs it. It writes the procurement plan record."
export const e4_1_3_5: Element = {
  id: "4.1.3.5", level: 4, parent: E4_1_3,
  pcf_id: 10246,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("create", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: InventoryItem, words: "the materials that can really be had in time" }, {
    result: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    work: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    who: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    cost: proposed([{ record: ProcurementPlan }, { record: Budget }], TEMPLATE_DRAFT),
    assumptions: proposed([{ record: ProductionStrategy }, { record: PurchaseOrder }], TEMPLATE_DRAFT),
    progress: proposed([{ computed: StockPositionComputation, from: E4_4_3_1 }, { record: PurchaseOrder }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: ProductionStrategy, place: "inside" },
    { record: StockPosition, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: LaborAndMaterialsPolicyControl, source: E4_1_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 14196, name: "Define production balance and control"
// APQC PCF 8.0, element 14196, definition: "Defining an equitable volume for the production of products/services that adheres to an equilibrium value, and creating a scheme of control for processing items. Create schematics for systematically planning, coordinating, and directing the manufacturing activities in line with the production balance determined."
// Ours, printed from the slots below, name: "Define the policy on how much to make so that parts and finished products stay in step"
// Ours, printed from the slots below, definition: "Define the policy on how much to make so that parts and finished products stay in step, so that every case of how much to make so that parts and finished products stay in step is decided the same way, without asking each time. The rules are stated by the production strategy record. Whom and what they bind is stated by the production strategy record. The figures it fixes are stated by the production strategy record. A departure from a rule is allowed only by the decision rights record. A broken rule is seen from stock position, which activity 4.4.3.1 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because no record says when this rule is read again. It starts when the procurement plan record is written. It reads the production strategy and procurement plan records. It is held to the function switch and labor and materials policy records. The supply chain agent performs it. It writes the production strategy record."
export const e4_1_3_6: Element = {
  id: "4.1.3.6", level: 4, parent: E4_1_3,
  pcf_id: 14196,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.54), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PolicyTemplate, { of: ProductionStrategy, words: "how much to make so that parts and finished products stay in step" }, {
    rules: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
    binds: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
    limits: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    breach: proposed({ computed: StockPositionComputation, from: E4_4_3_1 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "no record says when this rule is read again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductionStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductionStrategy, place: "inside" },
    { record: ProcurementPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
