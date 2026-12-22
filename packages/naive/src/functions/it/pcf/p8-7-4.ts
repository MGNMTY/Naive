// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_1_5_2, E8_7, E8_7_4, E8_7_4_1, E8_7_4_2, E8_7_4_3, E8_7_4_4, E8_7_4_5, E8_7_6, E8_7_8 } from "./handles.ts";
import { E5_3_3, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, BudgetTemplate, CapabilityTemplate, ChangeTemplate, PlanTemplate, StrategyTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { ChangeRequest } from "../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const InfrastructureCapacityComputation = owed("infrastructure-capacity", "computation", "a computation with no module yet");
const ItDemandForecastComputation = owed("it-demand-forecast", "computation", "a computation with no module yet");
const InfrastructureCapacity = owed("infrastructure-capacity", "record-type", "a derived record type with no module yet");
const BudgetRequest = owed("budget", "request", "a request kind with no module yet", "budget");
const ChangeAsked = owed("change", "request", "a request kind with no module yet", "change");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const BudgetCycleStarted = owed("budget-cycle-started", "trigger", "a schedule with no module yet", "the budget cycle starts");
const InfrastructureCapacityCrossedLine = owed("infrastructure-capacity-crossed-line", "trigger", "an event with no module yet", "infrastructure capacity crosses a line");

// APQC PCF 8.0, element 20888, name: "Develop and manage infrastructure resource planning"
// APQC PCF 8.0, element 20888, definition: "Developing and managing the resources required for administration of infrastructure. Manage the IT inventory and assets to meet organization's IT resource capacity."
// Ours, printed from the slots below, name: "Make the plan for the IT infrastructure the business will need"
// Ours, printed from the slots below, definition: "Make the plan for the IT infrastructure the business will need, so that those who work on the IT infrastructure the business will need reach one result by a date, and each knows their part. The result it is meant to reach is stated by the goal record. The work that gets there is stated by a change request that activity 8.7.4.4 raises. Who does each part is stated by the team plan record. By when each part is done is stated by the change request record. The money and hours it may use are stated by the budget record. What it takes for granted is stated by infrastructure capacity, which activity 8.7.4.3 computes. Whether it is on course is seen from infrastructure capacity, which activity 8.7.4.2 computes. It is approved only by the decision rights record. It starts when infrastructure capacity crosses a line or the budget cycle starts. It reads the goal, product, configuration item, fixed asset, spend register and budget records. It is held to the decision rights record. The IT agent performs it. It raises a change request and a budget request. It computes infrastructure capacity."
export const e8_7_4: Element = {
  id: "8.7.4", level: 3, parent: E8_7,
  pcf_id: 20888,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: ConfigurationItem, words: "the IT infrastructure the business will need" }, {
    result: proposed({ record: Goal }, TEMPLATE_DRAFT),
    work: proposed({ request: ChangeAsked, raised_by: E8_7_4_4 }, TEMPLATE_DRAFT),
    who: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    assumptions: proposed({ computed: InfrastructureCapacityComputation, from: E8_7_4_3 }, TEMPLATE_DRAFT),
    progress: proposed({ computed: InfrastructureCapacityComputation, from: E8_7_4_2 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: InfrastructureCapacity, type: "computed", place: "inside", by: InfrastructureCapacityComputation },
    { record: ChangeAsked, type: "stored", place: "inside" },
    { record: BudgetRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Product, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: Budget, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: InfrastructureCapacityCrossedLine },
    { kind: "schedule", ref: BudgetCycleStarted },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet organization 's IT resource capacity", DEFINITION_CUE, 0.98),
  arrows: proposed([{"to":E8_7_8,"kind":"mechanism"},{"to":E5_3_3,"kind":"mechanism"},{"to":E5_4_2,"kind":"mechanism"},{"to":E8_7_6,"kind":"mechanism"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20889, name: "Develop IT service delivery strategy"
// APQC PCF 8.0, element 20889, definition: "Creating a strategy for delivering IT services and solutions. Establish the sourcing strategy. Establish the delivery process procedures and tools. Examine and choose the most effective methodologies and tools."
// Ours, printed from the slots below, name: "Develop the strategy for providing the IT infrastructure"
// Ours, printed from the slots below, definition: "Develop the strategy for providing the IT infrastructure, so that the separate choices about providing the IT infrastructure pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by infrastructure capacity, which activity 8.7.4.3 computes. The approach chosen is stated by a change request that activity 8.7.4.1 raises. What it chooses not to do is stated by nothing, because a change request says what will change and not what was ruled out. Why it should work is stated by the product record and the configuration item record. Whether it works is seen from infrastructure capacity, which activity 8.7.4.2 computes. It is settled, and changed, only by the decision rights record. It starts when infrastructure capacity crosses a line or the budget cycle starts. It reads the goal, product and configuration item records. It is held to the decision rights record. The IT agent performs it. It raises a change request."
export const e8_7_4_1: Element = {
  id: "8.7.4.1", level: 4, parent: E8_7_4,
  pcf_id: 20889,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: ConfigurationItem, words: "providing the IT infrastructure" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ computed: InfrastructureCapacityComputation, from: E8_7_4_3 }, TEMPLATE_DRAFT),
    approach: proposed({ request: ChangeAsked, raised_by: E8_7_4_1 }, TEMPLATE_DRAFT),
    gives_up: proposed({ none: "a change request says what will change and not what was ruled out" }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: Product }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    progress: proposed({ computed: InfrastructureCapacityComputation, from: E8_7_4_2 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeAsked, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Product, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20890, name: "Assess IT infrastructure business objectives"
// APQC PCF 8.0, element 20890, definition: "Assessing the goals and objectives of IT infrastructure and how it contributes to the overall business objectives."
// Ours, printed from the slots below, name: "Make the assessment of the fit between the IT infrastructure and the business's goals"
// Ours, printed from the slots below, definition: "Make the assessment of the fit between the IT infrastructure and the business's goals, so that whether the fit between the IT infrastructure and the business's goals is good enough is known from evidence, and something is done about it. What is looked at is stated by the configuration item record. It is held against the goal record and the product record. The evidence is stated by infrastructure capacity, which activity 8.7.4.3 computes. What was found is stated by infrastructure capacity, which activity 8.7.4.2 computes. Who judges is stated by the team plan record. What is done about it is stated by a change request that activity 8.7.4.4 raises. It starts when infrastructure capacity crosses a line or the budget cycle starts. It reads the goal and product records. It is held to the decision rights record. The IT agent performs it. It computes infrastructure capacity."
export const e8_7_4_2: Element = {
  id: "8.7.4.2", level: 4, parent: E8_7_4,
  pcf_id: 20890,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ConfigurationItem, words: "the fit between the IT infrastructure and the business's goals" }, {
    of: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    against: proposed([{ record: Goal }, { record: Product }], TEMPLATE_DRAFT),
    evidence: proposed({ computed: InfrastructureCapacityComputation, from: E8_7_4_3 }, TEMPLATE_DRAFT),
    found: proposed({ computed: InfrastructureCapacityComputation, from: E8_7_4_2 }, TEMPLATE_DRAFT),
    by: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    next: proposed({ request: ChangeAsked, raised_by: E8_7_4_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: InfrastructureCapacity, type: "computed", place: "inside", by: InfrastructureCapacityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20891, name: "Determine ongoing IT infrastructure capabilities"
// APQC PCF 8.0, element 20891, definition: "Determining existing IT infrastructure capabilities. Identify the gaps and needs in order to enhance the existing IT infrastructure to meet growth objectives."
// Ours, printed from the slots below, name: "Work out the capability for carrying today's IT load and the load to come"
// Ours, printed from the slots below, definition: "Work out the capability for carrying today's IT load and the load to come, so that the business can do what carrying today's IT load and the load to come asks of it when it is needed. What it lets the business do is stated by the configuration item record. How well it can do it today is stated by infrastructure capacity, which activity 8.7.4.3 computes. How well it needs to is stated by it demand forecast, which activity 8.1.5.2 computes. It rests on the configuration item record and the fixed asset record. What the shortfall costs is stated by nothing, because no record puts a cost on running out of capacity. Who answers for it is stated by the configuration item record. It starts when infrastructure capacity crosses a line or the budget cycle starts. It reads the configuration item record. It is held to the decision rights record. The IT agent performs it. It computes infrastructure capacity."
export const e8_7_4_3: Element = {
  id: "8.7.4.3", level: 4, parent: E8_7_4,
  pcf_id: 20891,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.51), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CapabilityTemplate, { of: ConfigurationItem, words: "carrying today's IT load and the load to come" }, {
    does: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    level: proposed({ computed: InfrastructureCapacityComputation, from: E8_7_4_3 }, TEMPLATE_DRAFT),
    needed: proposed({ computed: ItDemandForecastComputation, from: E8_1_5_2 }, TEMPLATE_DRAFT),
    rests_on: proposed([{ record: ConfigurationItem }, { record: FixedAsset }], TEMPLATE_DRAFT),
    shortfall: proposed({ none: "no record puts a cost on running out of capacity" }, TEMPLATE_DRAFT),
    owner: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: InfrastructureCapacity, type: "computed", place: "inside", by: InfrastructureCapacityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ConfigurationItem, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("enhance the existing IT infrastructure to meet growth objectives", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20892, name: "Plan IT infrastructure change"
// APQC PCF 8.0, element 20892, definition: "Identify the gaps and needs of existing IT infrastructure. Plan and develop strategies to upgrade/replace existing IT infrastructure."
// Ours, printed from the slots below, name: "Plan each change to the IT infrastructure"
// Ours, printed from the slots below, definition: "Plan each change to the IT infrastructure, so that the IT infrastructure is altered on purpose, and what depended on the old way still works. What is altered is stated by a change request that activity 8.7.4.4 raises. Why it is made is stated by infrastructure capacity, which activity 8.7.4.3 computes. Whom and what it touches is stated by the configuration item record and the fixed asset record. What could go wrong is stated by the change request record. How it is undone is stated by the change request record. It is approved only by the decision rights record. That it took hold is shown by the configuration item record. It starts when the infrastructure capacity record is written. It reads the infrastructure capacity, configuration item and fixed asset records. It is held to the decision rights record. The IT agent performs it. It raises a change request."
export const e8_7_4_4: Element = {
  id: "8.7.4.4", level: 4, parent: E8_7_4,
  pcf_id: 20892,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("plan", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ChangeTemplate, { of: ConfigurationItem, words: "the IT infrastructure" }, {
    from_to: proposed({ request: ChangeAsked, raised_by: E8_7_4_4 }, TEMPLATE_DRAFT),
    reason: proposed({ computed: InfrastructureCapacityComputation, from: E8_7_4_3 }, TEMPLATE_DRAFT),
    touches: proposed([{ record: ConfigurationItem }, { record: FixedAsset }], TEMPLATE_DRAFT),
    risk: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    back: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeAsked, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: InfrastructureCapacity, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20893, name: "Plan and budget IT license usage volumes"
// APQC PCF 8.0, element 20893, definition: "Creating a plan associated with usage volumes of IT licenses. Develop a framework to govern the licensing of an IT services along with identified usage volumes. Determine the amount of investment in IT license usage volumes and how would the license volumes be financed."
// Ours, printed from the slots below, name: "Plan and request the budget for software licences"
// Ours, printed from the slots below, definition: "Plan and request the budget for software licences, so that what is spent on software licences is decided before it is spent. What the money is for is stated by the configuration item record. How much is stated by a budget request that activity 8.7.4.5 raises. The period it covers is stated by the budget record. What has been spent is seen from the spend register record. What follows when it is overspent is stated by nothing, because no record says what follows when licences cost more than planned. It is approved, and changed, only by the decision rights record. It starts when infrastructure capacity crosses a line or the budget cycle starts. It reads the configuration item, spend register and budget records. It is held to the decision rights record. The IT agent performs it. It raises a budget request."
export const e8_7_4_5: Element = {
  id: "8.7.4.5", level: 4, parent: E8_7_4,
  pcf_id: 20893,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("plan and request", TEMPLATE_DRAFT) },
  object: proposed(objectOf(BudgetTemplate, { of: ConfigurationItem, words: "software licences" }, {
    for: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    amount: proposed({ request: BudgetRequest, raised_by: E8_7_4_5 }, TEMPLATE_DRAFT),
    period: proposed({ record: Budget }, TEMPLATE_DRAFT),
    spent: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    over: proposed({ none: "no record says what follows when licences cost more than planned" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BudgetRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConfigurationItem, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_7_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
