// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E4_2, E4_2_1, E4_2_1_3, E4_2_1_4, E4_2_1_5, E4_2_3, E4_2_4, E4_2_5_2 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, ContinuityTemplate, CostTemplate, GoalTemplate, Governance, IdeaTemplate, PlanTemplate, RequirementTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { ContinuityPlan } from "../../../records/types/continuity-plan.record.ts";
import { ControlTest } from "../../../records/types/control-test.record.ts";
import { Control } from "../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../records/types/corrective-action.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Exercise } from "../../../records/types/exercise.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { InventoryItem } from "../../../records/types/inventory-item.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { ProcurementPlan } from "../../../records/types/procurement-plan.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const SpendProfileComputation = owed("spend-profile", "computation", "a computation with no module yet");
const SupplierPerformanceComputation = owed("supplier-performance", "computation", "a computation with no module yet");
const SupplyMatchComputation = owed("supply-match", "computation", "a computation with no module yet");
const FunctionSwitchControl = owed("function-switch", "control", "a rule the function views name, with no module yet", "function switch");
const SupplierStatusDecision = owed("supplier-status", "decision", "a decision kind with no module yet", "supplier status");
const ProductionStrategy = owed("production-strategy", "record-type", "the function views name it; its schema is not built");
const SpendProfile = owed("spend-profile", "record-type", "a derived record type with no module yet");
const SupplyMatch = owed("supply-match", "record-type", "a derived record type with no module yet");
const ContingencyPlanRequest = owed("contingency-plan", "request", "a request kind with no module yet", "contingency plan");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const SupplyChainAgent = owed("supply-chain-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const BudgetChanged = owed("budget-changed", "trigger", "an event with no module yet", "the budget changes");
const ProcurementSwitchedOn = owed("procurement-switched-on", "trigger", "an event with no module yet", "a person switches on procuring materials and services");
const SpendProfileCrossedLine = owed("spend-profile-crossed-line", "trigger", "an event with no module yet", "the spend profile crosses a line");

// APQC PCF 8.0, element 10277, name: "Provide sourcing governance"
// APQC PCF 8.0, element 10277, definition: "Creating strategies for procuring materials and services from various sources, and for managing and evaluating categories. Establish a procurement process that describes the approach for obtaining products and purchasing activities. Evaluate the sources. Create sourcing relationships in order to continuously improve. Re-evaluate purchasing activities. Suggested KPIs"
// Ours, printed from the slots below, name: "Provide the governance of whom the business buys from and what it spends"
// Ours, printed from the slots below, definition: "Provide the governance of whom the business buys from and what it spends, so that decisions about whom the business buys from and what it spends are made by the right party, under known rules, and can be checked and changed. The decisions it governs are the supplier status decision and the procurement plan record. Who holds each decision is stated by the decision rights record. Each decision is held to the policy record and the control record. Whether the rules are kept is seen from spend profile, which activity 4.2.1.5 computes and the control test record. A broken rule is answered by the corrective action record. The governance itself changes only by the decision rights record. It starts when a person switches on procuring materials and services, the budget changes or the spend profile crosses a line. It reads the spend register, budget, goal, purchase order, supplier and production strategy records. It is held to the function switch and decision rights records. The supply chain agent performs it. It writes the procurement plan, policy and control records. It raises a contingency plan request. It computes spend profile and supply match."
export const e4_2_1: Element = {
  id: "4.2.1", level: 3, parent: E4_2,
  pcf_id: 10277,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.66), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(Governance, { of: Supplier, words: "whom the business buys from and what it spends" }, {
    decisions: proposed([{ decision: SupplierStatusDecision }, { record: ProcurementPlan }], TEMPLATE_DRAFT),
    rights: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    rules: proposed([{ record: Policy }, { record: Control }], TEMPLATE_DRAFT),
    watching: proposed([{ computed: SpendProfileComputation, from: E4_2_1_5 }, { record: ControlTest }], TEMPLATE_DRAFT),
    remedy: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    amendment: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProcurementPlan, type: "stored", place: "inside" },
    { record: SpendProfile, type: "computed", place: "inside", by: SpendProfileComputation },
    { record: SupplyMatch, type: "computed", place: "inside", by: SupplyMatchComputation },
    { record: Policy, type: "stored", place: "inside" },
    { record: Control, type: "stored", place: "inside" },
    { record: ContingencyPlanRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: SpendRegister, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Goal, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: ProductionStrategy, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ProcurementSwitchedOn },
    { kind: "event", ref: BudgetChanged },
    { kind: "event", ref: SpendProfileCrossedLine },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("continuously improve", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: proposed([{"to":E4_2_4,"kind":"control"},{"to":E4_2_3,"kind":"control"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 10281, name: "Develop procurement plan"
// APQC PCF 8.0, element 10281, definition: "Creating a plan for procuring materials and services. Plan what to buy, when, and from what sources. Include project requirements, the procurement team, the justification for the procurement, a timeline of events, and an explanation of the supplier selection process. Outline specific actions to start and complete purchases in order to adhere to best practices."
// Ours, printed from the slots below, name: "Develop the plan for what to buy, when and from whom"
// Ours, printed from the slots below, definition: "Develop the plan for what to buy, when and from whom, so that those who work on what to buy, when and from whom reach one result by a date, and each knows their part. The result it is meant to reach is stated by the goal record and the production strategy record. The work that gets there is stated by the procurement plan record. Who does each part is stated by the procurement plan record. By when each part is done is stated by the procurement plan record. The money and hours it may use are stated by the budget record and the procurement plan record. What it takes for granted is stated by the production strategy record and the procurement plan record. Whether it is on course is seen from spend profile, which activity 4.2.1.5 computes. It is approved only by the decision rights record. It starts when a person switches on procuring materials and services, the budget changes or the spend profile crosses a line. It reads the goal, budget and production strategy records. It is held to the function switch and decision rights records. The supply chain agent performs it. It writes the procurement plan record."
export const e4_2_1_1: Element = {
  id: "4.2.1.1", level: 4, parent: E4_2_1,
  pcf_id: 10281,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PlanTemplate, { of: PurchaseOrder, words: "what to buy, when and from whom" }, {
    result: proposed([{ record: Goal }, { record: ProductionStrategy }], TEMPLATE_DRAFT),
    work: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    who: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    cost: proposed([{ record: Budget }, { record: ProcurementPlan }], TEMPLATE_DRAFT),
    assumptions: proposed([{ record: ProductionStrategy }, { record: ProcurementPlan }], TEMPLATE_DRAFT),
    progress: proposed({ computed: SpendProfileComputation, from: E4_2_1_5 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Budget, place: "inside" },
    { record: ProductionStrategy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10282, name: "Clarify purchasing requirements"
// APQC PCF 8.0, element 10282, definition: "Defining the purchasing requirements for materials and services. Specify the exact inventory required for the production process. Create a specific quotation for all the sources in order to avoid any duplication or overlap."
// Ours, printed from the slots below, name: "Clarify each requirement of any purchase for the business"
// Ours, printed from the slots below, definition: "Clarify each requirement of any purchase for the business, so that whoever makes any purchase for the business, and whoever checks it, mean the same thing by done. What must hold is stated by the procurement plan record and the policy record. Where it comes from is stated by the production strategy record. What must meet it is stated by the supplier record and the purchase order record. By when it must hold is stated by the procurement plan record. That it holds is shown by the control test record. It is changed or dropped only by the decision rights record. It starts when a person switches on procuring materials and services, the budget changes or the spend profile crosses a line. It reads the procurement plan and production strategy records. It is held to the decision rights record. The supply chain agent performs it. It writes the procurement plan, policy and control records."
export const e4_2_1_2: Element = {
  id: "4.2.1.2", level: 4, parent: E4_2_1,
  pcf_id: 10282,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("clarify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: ProcurementPlan, words: "any purchase for the business" }, {
    must_hold: proposed([{ record: ProcurementPlan }, { record: Policy }], TEMPLATE_DRAFT),
    asked_by: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
    met_by: proposed([{ record: Supplier }, { record: PurchaseOrder }], TEMPLATE_DRAFT),
    due: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    check: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProcurementPlan, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: Control, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: ProductionStrategy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E4_2_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("avoid any duplication", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10283, name: "Establish materials management contingency plans"
// APQC PCF 8.0, element 10283, definition: "Developing a strategy to deal with issues projected to arise during implementation of the inventory plan. Identify how to react to issues that arise and require changes to the inventory plan, such as a vendor failing to deliver materials on time. Collaborate with production and suppliers to prepare solutions to projected problems."
// Ours, printed from the slots below, name: "Set up the continuity of the supply of materials"
// Ours, printed from the slots below, definition: "Set up the continuity of the supply of materials, so that the supply of materials keeps going, or comes back in time, when something breaks. What must not stop is stated by the procurement plan record. What could stop it is stated by the supplier record and supply match, which activity 4.2.1.4 computes. How long it may stop is stated by the continuity plan record. How it is brought back is stated by a contingency plan request that activity 4.2.1.3 raises and the continuity plan record. It is set in motion only by the decision rights record. That it works is shown by the exercise record. It starts when the procurement plan record is written. It reads the procurement plan, supplier and supply match records. It is held to the function switch and decision rights records. The supply chain agent performs it. It raises a contingency plan request."
export const e4_2_1_3: Element = {
  id: "4.2.1.3", level: 4, parent: E4_2_1,
  pcf_id: 10283,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("set up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ContinuityTemplate, { of: InventoryItem, words: "the supply of materials" }, {
    vital: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    threats: proposed([{ record: Supplier }, { computed: SupplyMatchComputation, from: E4_2_1_4 }], TEMPLATE_DRAFT),
    time: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    way: proposed([{ request: ContingencyPlanRequest, raised_by: E4_2_1_3 }, { record: ContinuityPlan }], TEMPLATE_DRAFT),
    declared_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    tested: proposed({ record: Exercise }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ContingencyPlanRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: SupplyMatch, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to prepare solutions to projected problems", DEFINITION_CUE, 0.85, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10284, name: "Match needs to supply capabilities"
// APQC PCF 8.0, element 10284, definition: "Synchronizing the requirements of materials and services and the capacity of suppliers for providing these materials and services. Revamp the procurement needs of the company in consideration of the capabilities of the suppliers."
// Ours, printed from the slots below, name: "Make the assessment of suppliers' ability to meet the business's needs"
// Ours, printed from the slots below, definition: "Make the assessment of suppliers' ability to meet the business's needs, so that whether suppliers' ability to meet the business's needs is good enough is known from evidence, and something is done about it. What is looked at is stated by the supplier record. It is held against the procurement plan record. The evidence is stated by the supplier record. What was found is stated by supply match, which activity 4.2.1.4 computes. Who judges is stated by nothing, because code compares needs with suppliers, and no person judges the match. What is done about it is stated by the procurement plan record and a contingency plan request that activity 4.2.1.3 raises. It starts when the procurement plan record is written. It reads the procurement plan and supplier records. It is held to the function switch and decision rights records. The supply chain agent performs it. It computes supply match."
export const e4_2_1_4: Element = {
  id: "4.2.1.4", level: 4, parent: E4_2_1,
  pcf_id: 10284,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.48), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Supplier, words: "suppliers' ability to meet the business's needs" }, {
    of: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    against: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    found: proposed({ computed: SupplyMatchComputation, from: E4_2_1_4 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code compares needs with suppliers, and no person judges the match" }, TEMPLATE_DRAFT),
    next: proposed([{ record: ProcurementPlan }, { request: ContingencyPlanRequest, raised_by: E4_2_1_3 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupplyMatch, type: "computed", place: "inside", by: SupplyMatchComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10285, name: "Analyze organization’s spend profile"
// APQC PCF 8.0, element 10285, definition: "Evaluating the spend profile of the organization. Collect, cleanse, classify, and analyze the procurement data with the purpose of reducing procurement costs, improving efficiency, and monitoring compliance."
// Ours, printed from the slots below, name: "Analyze the cost of everything the business buys"
// Ours, printed from the slots below, definition: "Analyze the cost of everything the business buys, so that the business knows what everything the business buys really takes, and whether it is worth it. The amount is stated by spend profile, which activity 4.2.1.5 computes. What makes it go up or down is stated by the purchase order record. What it buys is stated by the spend register record and the purchase order record. What it is charged to is stated by the spend register record. What is done about it is stated by the procurement plan record. It starts when a person switches on procuring materials and services, the budget changes or the spend profile crosses a line. It reads the spend register and purchase order records. It is held to the function switch and decision rights records. The supply chain agent performs it. It computes spend profile."
export const e4_2_1_5: Element = {
  id: "4.2.1.5", level: 4, parent: E4_2_1,
  pcf_id: 10285,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.6), content: proposed("analyze", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CostTemplate, { of: SpendRegister, words: "everything the business buys" }, {
    amount: proposed({ computed: SpendProfileComputation, from: E4_2_1_5 }, TEMPLATE_DRAFT),
    cause: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    buys: proposed([{ record: SpendRegister }, { record: PurchaseOrder }], TEMPLATE_DRAFT),
    charged_to: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    answer: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SpendProfile, type: "computed", place: "inside", by: SpendProfileComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SpendRegister, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10286, name: "Seek opportunities to improve efficiency and value"
// APQC PCF 8.0, element 10286, definition: "Seeking the most efficient sourcing and procurement opportunities."
// Ours, printed from the slots below, name: "Look for each idea for buying for less or getting more for the money"
// Ours, printed from the slots below, definition: "Look for each idea for buying for less or getting more for the money, so that a good idea for buying for less or getting more for the money is not lost, and a weak one is dropped early. The thing itself is stated by the procurement plan record. Who had it is stated by nothing, because no record says who had the idea. The need it would meet is stated by spend profile, which activity 4.2.1.5 computes. What it could be worth is stated by the procurement plan record. The cheapest way to find out is stated by nothing, because no record says how to try a saving out cheaply first. Whether it is taken up, kept or dropped is stated by the procurement plan record. It starts when the spend profile record is written. It reads the procurement plan and spend profile records. It is held to the function switch and decision rights records. The supply chain agent performs it. It writes the procurement plan record."
export const e4_2_1_6: Element = {
  id: "4.2.1.6", level: 4, parent: E4_2_1,
  pcf_id: 10286,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("look for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IdeaTemplate, { of: ProcurementPlan, words: "buying for less or getting more for the money" }, {
    what: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    from: proposed({ none: "no record says who had the idea" }, TEMPLATE_DRAFT),
    need: proposed({ computed: SpendProfileComputation, from: E4_2_1_5 }, TEMPLATE_DRAFT),
    worth: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    test: proposed({ none: "no record says how to try a saving out cheaply first" }, TEMPLATE_DRAFT),
    fate: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: SpendProfile, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21616, name: "Collaborate with suppliers to align with long term business goals"
// APQC PCF 8.0, element 21616, definition: "Collaborating with the suppliers of materials and services in order to determine new opportunities for sourcing, share market insights, manage risk, identify and align supplier capabilities with long-term business goals."
// Ours, printed from the slots below, name: "Agree each goal for long-term work with key suppliers"
// Ours, printed from the slots below, definition: "Agree each goal for long-term work with key suppliers, so that everyone working on long-term work with key suppliers can tell what is meant to become true, and whether it has. What is true once it is met is stated by the procurement plan record. The figure that shows it is stated by supplier performance, which activity 4.2.5.2 computes. The date it is meant for is stated by the procurement plan record. Who answers for it is stated by the procurement plan record. The larger goal it serves is stated by the goal record. It is set, and changed, only by the decision rights record. It starts when a person switches on procuring materials and services, the budget changes or the spend profile crosses a line. It reads the goal and supplier records. It is held to the function switch and decision rights records. The founder performs it. It writes the procurement plan record."
export const e4_2_1_7: Element = {
  id: "4.2.1.7", level: 4, parent: E4_2_1,
  pcf_id: 21616,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("agree", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: Supplier, words: "long-term work with key suppliers" }, {
    true_when: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    measure: proposed({ computed: SupplierPerformanceComputation, from: E4_2_5_2 }, TEMPLATE_DRAFT),
    due: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    owner: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    serves: proposed({ record: Goal }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to align with long term business goals", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
