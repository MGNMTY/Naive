// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_2, E8_2_2, E8_2_2_5, E8_2_5_4, E8_2_6_2 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, BudgetTemplate, DecisionTemplate, GoalTemplate, InvestmentPortfolio, PolicyTemplate, ResourceTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { StrategicInitiative } from "../../../records/types/strategic-initiative.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ItPortfolioValueComputation = owed("it-portfolio-value", "computation", "a computation with no module yet");
const ItSpendComputation = owed("it-spend", "computation", "a computation with no module yet");
const ItMeasuresAndAllocationDecision = owed("it-measures-and-allocation", "decision", "a decision kind with no module yet", "IT measures and allocation");
const ItValueCriteriaDecision = owed("it-value-criteria", "decision", "a decision kind with no module yet", "IT value criteria");
const PortfolioAdjustmentDecision = owed("portfolio-adjustment", "decision", "a decision kind with no module yet", "portfolio adjustment");
const ResourcesRequest = owed("resources", "request", "a request kind with no module yet", "resources");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const BudgetChanged = owed("budget-changed", "trigger", "an event with no module yet", "the budget changes");
const BusinessCaseDecided = owed("business-case-decided", "trigger", "an event with no module yet", "a business case is decided");
const TechnologyConceptPromoted = owed("technology-concept-promoted", "trigger", "an event with no module yet", "a technology concept is promoted");

// APQC PCF 8.0, element 20660, name: "Manage IT portfolio strategy"
// APQC PCF 8.0, element 20660, definition: "Strategy for systematic management of IT investments, projects, and activities. Analyze and examine the value of the IT portfolio and allocate resources based on business objectives."
// Ours, printed from the slots below, name: "Manage the portfolio of IT projects"
// Ours, printed from the slots below, definition: "Manage the portfolio of IT projects, so that money and time go to the IT projects that serve the business best, and stop going to the rest. What is in it is stated by the project record. Each is judged by the IT value criteria decision. How much each one gets is stated by the project record and the budget record. How the whole is balanced is stated by the IT value criteria decision. What leaves it, and why, is stated by the portfolio adjustment decision. Who decides is stated by the decision rights record. It starts when a business case is decided, a technology concept is promoted or the budget changes. It reads the goal, budget, spend register, strategic initiative and project records. It is held to the decision rights record. The IT agent performs it. It writes the project record. It records the IT value criteria decision. It raises a resources request."
export const e8_2_2: Element = {
  id: "8.2.2", level: 3, parent: E8_2,
  pcf_id: 20660,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InvestmentPortfolio, { of: Project, words: "IT projects" }, {
    members: proposed({ record: Project }, TEMPLATE_DRAFT),
    judged_by: proposed({ decision: ItValueCriteriaDecision }, TEMPLATE_DRAFT),
    share: proposed([{ record: Project }, { record: Budget }], TEMPLATE_DRAFT),
    balance: proposed({ decision: ItValueCriteriaDecision }, TEMPLATE_DRAFT),
    dropped: proposed({ decision: PortfolioAdjustmentDecision }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Project, type: "stored", place: "inside" },
    { record: ItValueCriteriaDecision, type: "stored", place: "inside" },
    { record: ResourcesRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Budget, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: Project, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: BusinessCaseDecided },
    { kind: "event", ref: TechnologyConceptPromoted },
    { kind: "event", ref: BudgetChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20661, name: "Establish and validate IT value criteria"
// APQC PCF 8.0, element 20661, definition: "Create and certify the standards to determine the value of the investments, projects, and activities of IT function for the overall business objectives."
// Ours, printed from the slots below, name: "Set the policy on choosing which IT projects are worth their money"
// Ours, printed from the slots below, definition: "Set the policy on choosing which IT projects are worth their money, so that every case of choosing which IT projects are worth their money is decided the same way, without asking each time. The rules are stated by the IT value criteria decision. Whom and what they bind is stated by the project record. The figures it fixes are stated by the IT value criteria decision. A departure from a rule is allowed only by the decision rights record. A broken rule is seen from it portfolio value, which activity 8.2.6.2 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because no record gives a date to read the criteria again. It starts when a business case is decided, a technology concept is promoted or the budget changes. It reads the goal and strategic initiative records. It is held to the decision rights record. The founder performs it. It records the IT value criteria decision."
export const e8_2_2_1: Element = {
  id: "8.2.2.1", level: 4, parent: E8_2_2,
  pcf_id: 20661,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: ItValueCriteriaDecision, words: "choosing which IT projects are worth their money" }, {
    rules: proposed({ decision: ItValueCriteriaDecision }, TEMPLATE_DRAFT),
    binds: proposed({ record: Project }, TEMPLATE_DRAFT),
    limits: proposed({ decision: ItValueCriteriaDecision }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    breach: proposed({ computed: ItPortfolioValueComputation, from: E8_2_6_2 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "no record gives a date to read the criteria again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItValueCriteriaDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_2_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to determine the value of the investments , projects , and activities of IT function for the overall business objectives", DEFINITION_CUE, 0.93),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20662, name: "Determine IT portfolio investment balance"
// APQC PCF 8.0, element 20662, definition: "Determining the uninvested amount out of the total approved amount for overall IT management, IT investments, projects, and activities."
// Ours, printed from the slots below, name: "Split the budget for running, growing and changing IT"
// Ours, printed from the slots below, definition: "Split the budget for running, growing and changing IT, so that what is spent on running, growing and changing IT is decided before it is spent. What the money is for is stated by the IT value criteria decision. How much is stated by the budget record. The period it covers is stated by the budget record. What has been spent is seen from it spend, which activity 8.2.5.4 computes. What follows when it is overspent is stated by the IT measures and allocation decision. It is approved, and changed, only by the decision rights record. It starts when a business case is decided, a technology concept is promoted or the budget changes. It reads the budget, spend register and project records. It is held to the decision rights record. The founder performs it. It records the IT value criteria decision."
export const e8_2_2_2: Element = {
  id: "8.2.2.2", level: 4, parent: E8_2_2,
  pcf_id: 20662,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.45), content: proposed("split", TEMPLATE_DRAFT) },
  object: proposed(objectOf(BudgetTemplate, { of: Budget, words: "running, growing and changing IT" }, {
    for: proposed({ decision: ItValueCriteriaDecision }, TEMPLATE_DRAFT),
    amount: proposed({ record: Budget }, TEMPLATE_DRAFT),
    period: proposed({ record: Budget }, TEMPLATE_DRAFT),
    spent: proposed({ computed: ItSpendComputation, from: E8_2_5_4 }, TEMPLATE_DRAFT),
    over: proposed({ decision: ItMeasuresAndAllocationDecision }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItValueCriteriaDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Budget, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: Project, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_2_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20663, name: "Evaluate proposed IT investment projects"
// APQC PCF 8.0, element 20663, definition: "Evaluating IT investment projects to achieve overall business objectives in regard to implementation, efficiency, and profitability."
// Ours, printed from the slots below, name: "Make the assessment of each proposed IT project"
// Ours, printed from the slots below, definition: "Make the assessment of each proposed IT project, so that whether each proposed IT project is good enough is known from evidence, and something is done about it. What is looked at is stated by the project record. It is held against the IT value criteria decision. The evidence is stated by the project record and the budget record. What was found is stated by the project record. Who judges is stated by the decision rights record. What is done about it is stated by the project record. It starts when the IT value criteria decision is taken. It reads the project, IT value criteria and budget records. It is held to the decision rights record. The IT agent performs it. It writes the project record."
export const e8_2_2_3: Element = {
  id: "8.2.2.3", level: 4, parent: E8_2_2,
  pcf_id: 20663,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Project, words: "each proposed IT project" }, {
    of: proposed({ record: Project }, TEMPLATE_DRAFT),
    against: proposed({ decision: ItValueCriteriaDecision }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Project }, { record: Budget }], TEMPLATE_DRAFT),
    found: proposed({ record: Project }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ record: Project }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Project, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: ItValueCriteriaDecision, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("achieve overall business objectives in regard to implementation", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20664, name: "Prioritize IT projects"
// APQC PCF 8.0, element 20664, definition: "Listing the IT projects in the order of most important to the least. Determining which of many IT projects are most important or critical to business operations."
// Ours, printed from the slots below, name: "Make the decision about which IT projects come first"
// Ours, printed from the slots below, definition: "Make the decision about which IT projects come first, so that the choice about which IT projects come first is made once, by the one who may make it, for reasons that can be read later. The question is stated by nothing, because the order is written on the projects and no record puts it as a question. What could be chosen is stated by the project record. The options are judged by the IT value criteria decision. What is known about each option is stated by the project record. Who may decide is stated by the decision rights record. What follows from it is stated by the project record. It starts when the IT value criteria decision is taken. It reads the project and IT value criteria records. It is held to the decision rights record. The IT agent performs it. It writes the project record."
export const e8_2_2_4: Element = {
  id: "8.2.2.4", level: 4, parent: E8_2_2,
  pcf_id: 20664,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Project, words: "which IT projects come first" }, {
    question: proposed({ none: "the order is written on the projects and no record puts it as a question" }, TEMPLATE_DRAFT),
    options: proposed({ record: Project }, TEMPLATE_DRAFT),
    criteria: proposed({ decision: ItValueCriteriaDecision }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Project }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: Project }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Project, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: ItValueCriteriaDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_2_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20665, name: "Align IT resources to strategic priorities"
// APQC PCF 8.0, element 20665, definition: "Aligning physical IT resources like software, IT infrastructure, networks, and non- physical resources like technology expertise, to strategic objectives ranked by their importance in achieving the strategic goals."
// Ours, printed from the slots below, name: "Ask for the resources for the IT projects that come first"
// Ours, printed from the slots below, definition: "Ask for the resources for the IT projects that come first, so that the work of the IT projects that come first is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by a resources request that activity 8.2.2.5 raises. What is there is stated by the budget record and the team plan record. When it is needed is stated by the project record. Where it comes from is stated by a resources request that activity 8.2.2.5 raises. What it costs is stated by the project record and the spend register record. What happens when there is not enough is stated by the portfolio adjustment decision. It starts when the project record is written. It reads the project, budget and spend register records. It is held to the decision rights record. The IT agent performs it. It raises a resources request."
export const e8_2_2_5: Element = {
  id: "8.2.2.5", level: 4, parent: E8_2_2,
  pcf_id: 20665,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.51), content: proposed("ask for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ResourceTemplate, { of: Project, words: "the IT projects that come first" }, {
    what: proposed({ request: ResourcesRequest, raised_by: E8_2_2_5 }, TEMPLATE_DRAFT),
    have: proposed([{ record: Budget }, { record: TeamPlan }], TEMPLATE_DRAFT),
    when: proposed({ record: Project }, TEMPLATE_DRAFT),
    from: proposed({ request: ResourcesRequest, raised_by: E8_2_2_5 }, TEMPLATE_DRAFT),
    cost: proposed([{ record: Project }, { record: SpendRegister }], TEMPLATE_DRAFT),
    short: proposed({ decision: PortfolioAdjustmentDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ResourcesRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Budget, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_2_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20667, name: "Align IT portfolio to business objectives"
// APQC PCF 8.0, element 20667, definition: "Aligning IT investments, projects, and activities to achieve overall business objectives."
// Ours, printed from the slots below, name: "Name each goal for an IT project"
// Ours, printed from the slots below, definition: "Name each goal for an IT project, so that everyone working on an IT project can tell what is meant to become true, and whether it has. What is true once it is met is stated by the goal record and the project record. The figure that shows it is stated by the project record. The date it is meant for is stated by the project record. Who answers for it is stated by the project record. The larger goal it serves is stated by the goal record and the strategic initiative record. It is set, and changed, only by the decision rights record. It starts when a business case is decided, a technology concept is promoted or the budget changes. It reads the project, goal and strategic initiative records. It is held to the decision rights record. The IT agent performs it. It writes the project record."
export const e8_2_2_6: Element = {
  id: "8.2.2.6", level: 4, parent: E8_2_2,
  pcf_id: 20667,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.4), content: proposed("name", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: Project, words: "an IT project" }, {
    true_when: proposed([{ record: Goal }, { record: Project }], TEMPLATE_DRAFT),
    measure: proposed({ record: Project }, TEMPLATE_DRAFT),
    due: proposed({ record: Project }, TEMPLATE_DRAFT),
    owner: proposed({ record: Project }, TEMPLATE_DRAFT),
    serves: proposed([{ record: Goal }, { record: StrategicInitiative }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Project, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("achieve overall business objectives", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
