// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_1, E7_1_1, E7_1_1_5, E7_1_1_6, E7_1_1_8, E7_1_1_9, E7_1_2, E7_1_3_1, E7_5_1_7, E7_6_1 } from "./handles.ts";
import { E9_5_2 } from "../../finance/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VERB_CLASS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CommunicationTemplate, CostTemplate, DecisionTemplate, DesignTemplate, MetricTemplate, NeedTemplate, OrganizationStructure, PositioningTemplate, RoleTemplate, StrategyTemplate } from "../../metamodel/head-nouns.ts";
import { AgentCapability } from "../../../records/types/agent-capability.record.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MarketingBrand } from "../../../records/types/marketing-brand.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { OrgUnit } from "../../../records/types/org-unit.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Skill } from "../../../records/types/skill.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { Values } from "../../../records/types/values.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const EngagementAndRetentionIndicatorsComputation = owed("engagement-and-retention-indicators", "computation", "a computation with no module yet");
const HrCostComputation = owed("hr-cost", "computation", "a computation with no module yet");
const HrObjectiveRealizationComputation = owed("hr-objective-realization", "computation", "a computation with no module yet");
const VenturePhaseControl = owed("venture-phase", "control", "a rule the function views name, with no module yet", "venture phase");
const EmployeeCommunication = owed("employee-communication", "record-type", "the function views name it; its schema is not built");
const EmployeeSurveyResponse = owed("employee-survey-response", "record-type", "the function views name it; its schema is not built");
const HrCost = owed("hr-cost", "record-type", "a derived record type with no module yet");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const EmployerBrandRequest = owed("employer-brand", "request", "a request kind with no module yet", "employer brand");
const HrMeasuresRequest = owed("hr-measures", "request", "a request kind with no module yet", "HR measures");
const HrSystemsRequest = owed("hr-systems", "request", "a request kind with no module yet", "HR systems");
const PlanCostInBudgetRequest = owed("plan-cost-in-budget", "request", "a request kind with no module yet", "plan cost in budget");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const HumanCapitalAgent = owed("human-capital-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const GoalChanged = owed("goal-changed", "trigger", "an event with no module yet", "a goal changes");
const IntakeFinished = owed("intake-finished", "trigger", "an event with no module yet", "the intake of a new business is finished");
const TeamPlanRequested = owed("team-plan-requested", "trigger", "a request with no module yet", "Strategy asks for a team plan");

// APQC PCF 8.0, element 20958, name: "Develop human resources strategy"
// APQC PCF 8.0, element 20958, definition: "Creating a long-term plan that strategically aligns human resources with the company's goals. The HR function's focus is to ensure the organization has the necessary talent and capabilities to achieve its objectives, sustain its competitive advantage, and reduce employee turnover."
// Ours, printed from the slots below, name: "Develop the strategy for how the business manages its people"
// Ours, printed from the slots below, definition: "Develop the strategy for how the business manages its people, so that the separate choices about how the business manages its people pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the constraints record and the money summary record. The approach chosen is stated by the team plan record. What it chooses not to do is stated by nothing, because no record says what the business leaves out of how it manages people. Why it should work is stated by the team plan record. Whether it works is seen from hr objective realization, which activity 7.1.3.1 computes. It is settled, and changed, only by the decision rights record. It starts when the intake of a new business is finished, a goal changes or Strategy asks for a team plan. It reads the goal, constraints, values, people, money summary and marketing brand records. It is held to the decision rights, delegation and venture phase records. The human capital agent performs it. It writes the team plan and org unit records. It raises a HR measures request, an employer brand request and a HR systems request. It computes hr cost."
export const e7_1_1: Element = {
  id: "7.1.1", level: 3, parent: E7_1,
  pcf_id: 20958,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: TeamPlan, words: "how the business manages its people" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed([{ record: Constraints }, { record: MoneySummary }], TEMPLATE_DRAFT),
    approach: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    gives_up: proposed({ none: "no record says what the business leaves out of how it manages people" }, TEMPLATE_DRAFT),
    grounds: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    progress: proposed({ computed: HrObjectiveRealizationComputation, from: E7_1_3_1 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: TeamPlan, type: "stored", place: "inside" },
    { record: OrgUnit, type: "stored", place: "inside" },
    { record: HrCost, type: "computed", place: "inside", by: HrCostComputation },
    { record: HrMeasuresRequest, type: "stored", place: "inside" },
    { record: EmployerBrandRequest, type: "stored", place: "inside" },
    { record: HrSystemsRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Values, place: "inside" },
    { record: People, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: MarketingBrand, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: Delegation, source: BUSINESS },
    { ref: VenturePhaseControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: GoalChanged },
    { kind: "request", ref: TeamPlanRequested },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure the organization has the necessary talent", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E7_6_1,"kind":"control"},{"to":E9_5_2,"kind":"control"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 10418, name: "Identify strategic HR needs"
// APQC PCF 8.0, element 10418, definition: "Strategically defining the current and future needs for developing an efficient HR strategy."
// Ours, printed from the slots below, name: "Identify each need of the business for people and skills"
// Ours, printed from the slots below, definition: "Identify each need of the business for people and skills, so that the business can tell which needs of the business for people and skills are worth meeting, and when one has been met. Who has it is stated by the team plan record. What is lacking is stated by the team plan record. Whether it is needed or wanted is stated by nothing, because no record tells the people the business must have from those it would like. How often it is felt, and what it costs, is stated by nothing, because no record says what an unfilled need for people costs. How it is met today is stated by the people record. That it is real is shown by the goal record and the constraints record. What would count as met is stated by the team plan record. It starts when the intake of a new business is finished, a goal changes or Strategy asks for a team plan. It reads the goal, constraints and people records. It is held to the venture phase record. The human capital agent performs it. It writes the team plan record."
export const e7_1_1_1: Element = {
  id: "7.1.1.1", level: 4, parent: E7_1_1,
  pcf_id: 10418,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.48), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(NeedTemplate, { of: TeamPlan, words: "the business for people and skills" }, {
    who: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    lack: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    kind: proposed({ none: "no record tells the people the business must have from those it would like" }, TEMPLATE_DRAFT),
    weight: proposed({ none: "no record says what an unfilled need for people costs" }, TEMPLATE_DRAFT),
    met_today: proposed({ record: People }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Goal }, { record: Constraints }], TEMPLATE_DRAFT),
    met_when: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TeamPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: VenturePhaseControl, source: E7_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10419, name: "Define HR and business function roles and accountability"
// APQC PCF 8.0, element 10419, definition: "Outlining the charge and duty of the HR function by defining its responsibility areas, as well as ensuring its accountability. Establish the HR function by laying out the roles and responsibilities for this function and the rules and regulations guiding HR. Define the goals and objectives of the HR, as well as a mission and vision for this function. Create a mechanism involving a set of policies, code of conduct, and institutional procedure to ensure HR accountability."
// Ours, printed from the slots below, name: "Define each role in managing people, in the HR team and in every other team"
// Ours, printed from the slots below, definition: "Define each role in managing people, in the HR team and in every other team, so that every part of managing people, in the HR team and in every other team has one holder who knows it is theirs. What its holder answers for is stated by the team plan record. What its holder may decide is stated by the team plan record and the decision rights record. What its holder must be able to do is stated by the skill record. Who holds it is stated by the people record. Who oversees it is stated by the team plan record. Who stands in is stated by the team plan record. It starts when the intake of a new business is finished, a goal changes or Strategy asks for a team plan. It reads the team plan and people records. It is held to the decision rights and delegation records. The human capital agent performs it. It writes the team plan record."
export const e7_1_1_2: Element = {
  id: "7.1.1.2", level: 4, parent: E7_1_1,
  pcf_id: 10419,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RoleTemplate, { of: TeamPlan, words: "managing people, in the HR team and in every other team" }, {
    does: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    may: proposed([{ record: TeamPlan }, { record: DecisionRights }], TEMPLATE_DRAFT),
    needs: proposed({ record: Skill }, TEMPLATE_DRAFT),
    holder: proposed({ record: People }, TEMPLATE_DRAFT),
    reports_to: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    cover: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TeamPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E7_1_1 },
    { ref: Delegation, source: E7_1_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure HR accountability", DEFINITION_CUE, 0.93, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21430, name: "Determine HR function roles and structure"
// APQC PCF 8.0, element 21430, definition: "Establishing the roles that are required to execute the HR function. This process also examines the organizational structure required to support the organization."
// Ours, printed from the slots below, name: "Set up the organization structure for the HR team"
// Ours, printed from the slots below, definition: "Set up the organization structure for the HR team, so that everyone in the HR team knows whom they work with, who decides and where to turn. The groups are stated by the org unit record. Who answers to whom is stated by the org unit record. The roles in each group are stated by the org unit record. How the groups work together is stated by nothing, because the work of the HR team with other teams is not written down yet. It is settled, and changed, only by the decision rights record. It starts when the team plan record is written. It reads the team plan and people records. It is held to the decision rights, delegation and venture phase records. The human capital agent performs it. It writes the org unit record."
export const e7_1_1_3: Element = {
  id: "7.1.1.3", level: 4, parent: E7_1_1,
  pcf_id: 21430,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("set up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(OrganizationStructure, { of: OrgUnit, words: "the HR team" }, {
    units: proposed({ record: OrgUnit }, TEMPLATE_DRAFT),
    lines: proposed({ record: OrgUnit }, TEMPLATE_DRAFT),
    roles: proposed({ record: OrgUnit }, TEMPLATE_DRAFT),
    together: proposed({ none: "the work of the HR team with other teams is not written down yet" }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OrgUnit, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to execute the HR function", DEFINITION_CUE, 0.95, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21431, name: "Determine HR delivery model"
// APQC PCF 8.0, element 21431, definition: "Determining how an organization's human resources department offers services to and interacts with employees."
// Ours, printed from the slots below, name: "Make the decision about who serves employees on each HR matter, an agent or a person"
// Ours, printed from the slots below, definition: "Make the decision about who serves employees on each HR matter, an agent or a person, so that the choice about who serves employees on each HR matter, an agent or a person is made once, by the one who may make it, for reasons that can be read later. The question is stated by the team plan record. What could be chosen is stated by the agent capability record. The options are judged by the constraints record and the team plan record. What is known about each option is stated by the agent capability record. Who may decide is stated by the decision rights record. What follows from it is stated by the team plan record. It starts when the intake of a new business is finished, a goal changes or Strategy asks for a team plan. It reads the team plan and constraints records. It is held to the decision rights, delegation and venture phase records. The human capital agent performs it. It writes the team plan record."
export const e7_1_1_4: Element = {
  id: "7.1.1.4", level: 4, parent: E7_1_1,
  pcf_id: 21431,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: TeamPlan, words: "who serves employees on each HR matter, an agent or a person" }, {
    question: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    options: proposed({ record: AgentCapability }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Constraints }, { record: TeamPlan }], TEMPLATE_DRAFT),
    evidence: proposed({ record: AgentCapability }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TeamPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: Constraints, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10420, name: "Determine HR costs"
// APQC PCF 8.0, element 10420, definition: "Ascertaining the costs and expenses of the HR function. Identify and report HR investments using, for example, a cost approach or a present value of future earnings approach."
// Ours, printed from the slots below, name: "Work out the cost of every planned role"
// Ours, printed from the slots below, definition: "Work out the cost of every planned role, so that the business knows what every planned role really takes, and whether it is worth it. The amount is stated by hr cost, which activity 7.1.1.5 computes. What makes it go up or down is stated by the team plan record. What it buys is stated by the team plan record. What it is charged to is stated by the budget record. What is done about it is stated by a request to plan cost in budget that process 7.1.2 raises. It starts when the team plan record is written. It reads the team plan and money summary records. It is held to the decision rights, delegation and venture phase records. The human capital agent performs it. It computes hr cost."
export const e7_1_1_5: Element = {
  id: "7.1.1.5", level: 4, parent: E7_1_1,
  pcf_id: 10420,
  verb: { generic: proposed("combine", TEMPLATE_DRAFT), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CostTemplate, { of: TeamPlan, words: "every planned role" }, {
    amount: proposed({ computed: HrCostComputation, from: E7_1_1_5 }, TEMPLATE_DRAFT),
    cause: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    buys: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    charged_to: proposed({ record: Budget }, TEMPLATE_DRAFT),
    answer: proposed({ request: PlanCostInBudgetRequest, raised_by: E7_1_2 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: HrCost, type: "computed", place: "inside", by: HrCostComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10421, name: "Establish HR measures"
// APQC PCF 8.0, element 10421, definition: "Evaluating the performance of HR function. Lay out the course of HR procedures that would formulate a plan of action needed to fulfill strategic HR needs. Deploy measures such as hiring policies, leave management, internal code of conducts, and compensation structure."
// Ours, printed from the slots below, name: "Set each metric of HR work"
// Ours, printed from the slots below, definition: "Set each metric of HR work, so that how HR work is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record and a HR measures request that activity 7.1.1.6 raises. What is measured is stated by the metric record. It is worked out by the metric record. The latest reading is the metric reading record. Later readings are compared with the metric reading record. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when the team plan record is written. It reads the team plan and goal records. It is held to the decision rights, delegation and venture phase records. The human capital agent performs it. It raises a HR measures request."
export const e7_1_1_6: Element = {
  id: "7.1.1.6", level: 4, parent: E7_1_1,
  pcf_id: 10421,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: Metric, words: "HR work" }, {
    question: proposed([{ record: Metric }, { request: HrMeasuresRequest, raised_by: E7_1_1_6 }], TEMPLATE_DRAFT),
    measured: proposed({ record: Metric }, TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    baseline: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: HrMeasuresRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to fulfill strategic HR needs", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10422, name: "Communicate HR strategies"
// APQC PCF 8.0, element 10422, definition: "Conveying the strategies of HR function to employees and management. Effectively explain the vision, plans, and anticipated benefits of the HR strategy to employees, as well as the public. Develop statements and messages that are easy to read, informative, and relevant to the audience."
// Ours, printed from the slots below, name: "Send the communication about the HR strategy"
// Ours, printed from the slots below, definition: "Send the communication about the HR strategy, so that the people the HR strategy matters to know what they need to know, in time to use it. Whom it is for is stated by the people record. What it says is stated by the team plan record. In whose name it is sent is stated by the publication policy record. Where and when it reaches them is stated by the employee communication record. What it changed is seen from nothing, because no reading says whether employees understood how they will be managed. It goes out only once approved by the publication policy record. It starts when the team plan record is written. It reads the team plan and people records. It is held to the decision rights, delegation and venture phase records. The founder performs it."
export const e7_1_1_7: Element = {
  id: "7.1.1.7", level: 4, parent: E7_1_1,
  pcf_id: 10422,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: TeamPlan, words: "the HR strategy" }, {
    audience: proposed({ record: People }, TEMPLATE_DRAFT),
    message: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    sender: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    channel: proposed({ record: EmployeeCommunication }, TEMPLATE_DRAFT),
    effect: proposed({ none: "no reading says whether employees understood how they will be managed" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: hole("the approved text gives a request to communicate the strategy, and the process's outputs list no such request"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10432, name: "Develop strategy for HR systems/technologies/tools"
// APQC PCF 8.0, element 10432, definition: "Creating a strategy for the use of systems/technologies/tools in operating the HR function. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI). Create a strategy concerning the use and utility of HR support tools and technologies. Decide what specific tools to use and in what quantity. Determine the levels of technology required for the HR management."
// Ours, printed from the slots below, name: "Develop the strategy for the tools and systems HR uses"
// Ours, printed from the slots below, definition: "Develop the strategy for the tools and systems HR uses, so that the separate choices about the tools and systems HR uses pull the same way. The goal it serves is stated by the team plan record and the goal record. What stands in the way is stated by the constraints record. The approach chosen is stated by a HR systems request that activity 7.1.1.8 raises. What it chooses not to do is stated by nothing, because no record says which HR tools the business chose to go without. Why it should work is stated by the team plan record. Whether it works is seen from nothing, because no reading says whether the HR tools are worth having. It is settled, and changed, only by the decision rights record. It starts when the team plan record is written. It reads the team plan and constraints records. It is held to the decision rights, delegation and venture phase records. The human capital agent performs it. It raises a HR systems request."
export const e7_1_1_8: Element = {
  id: "7.1.1.8", level: 4, parent: E7_1_1,
  pcf_id: 10432,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: Connection, words: "the tools and systems HR uses" }, {
    end: proposed([{ record: TeamPlan }, { record: Goal }], TEMPLATE_DRAFT),
    obstacle: proposed({ record: Constraints }, TEMPLATE_DRAFT),
    approach: proposed({ request: HrSystemsRequest, raised_by: E7_1_1_8 }, TEMPLATE_DRAFT),
    gives_up: proposed({ none: "no record says which HR tools the business chose to go without" }, TEMPLATE_DRAFT),
    grounds: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    progress: proposed({ none: "no reading says whether the HR tools are worth having" }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: HrSystemsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: Constraints, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20606, name: "Manage employer branding"
// APQC PCF 8.0, element 20606, definition: "Creating, maintaining and communicating company's reputation and values to keep current employees and attract potential hires."
// Ours, printed from the slots below, name: "Manage the positioning of the business as a place to work"
// Ours, printed from the slots below, definition: "Manage the positioning of the business as a place to work, so that the customers the business as a place to work is for know why to choose it over the alternatives. Which customers it speaks to is stated by the stakeholder profile record. The need it speaks to is stated by the stakeholder profile record. What it promises them is stated by the values record and an employer brand request that activity 7.1.1.9 raises. What they would choose otherwise is stated by nothing, because no record says where else the people it wants could work. Why they should believe it is stated by engagement and retention indicators, which activity 7.5.1.7 computes. How it is recognized is stated by the marketing brand record. It starts when the team plan record is written. It reads the marketing brand, values and team plan records. It is held to the decision rights, delegation and venture phase records. The human capital agent performs it. It raises an employer brand request."
export const e7_1_1_9: Element = {
  id: "7.1.1.9", level: 4, parent: E7_1_1,
  pcf_id: 20606,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.47), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PositioningTemplate, { of: MarketingBrand, words: "the business as a place to work" }, {
    for: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    need: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    promise: proposed([{ record: Values }, { request: EmployerBrandRequest, raised_by: E7_1_1_9 }], TEMPLATE_DRAFT),
    instead_of: proposed({ none: "no record says where else the people it wants could work" }, TEMPLATE_DRAFT),
    proof: proposed({ computed: EngagementAndRetentionIndicatorsComputation, from: E7_5_1_7 }, TEMPLATE_DRAFT),
    look: proposed({ record: MarketingBrand }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: EmployerBrandRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MarketingBrand, place: "inside" },
    { record: Values, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to keep current employees and attract potential hires", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21639, name: "Design the employee experience"
// APQC PCF 8.0, element 21639, definition: "Designing the intended end-to-end employee experience across key moments in the employee lifecycle to support engagement, performance, retention, and alignment with organizational culture and workforce objectives."
// Ours, printed from the slots below, name: "Settle the design of an employee's time at the business, from joining to leaving"
// Ours, printed from the slots below, definition: "Settle the design of an employee's time at the business, from joining to leaving, so that whoever makes an employee's time at the business, from joining to leaving knows what to make, and it does what it is for once made. What it must do is stated by the team plan record and the values record. Its parts, and how they fit, are stated by the team plan record. How it behaves in use is stated by the employee survey response record. What it must stay within is stated by the constraints record. Why this was chosen is stated by the values record. That it works is shown by engagement and retention indicators, which activity 7.5.1.7 computes. It is approved only by the decision rights record. It starts when the intake of a new business is finished, a goal changes or Strategy asks for a team plan. It reads the team plan, values and people records. It is held to the decision rights, delegation and venture phase records. The human capital agent performs it. It writes the team plan record."
export const e7_1_1_10: Element = {
  id: "7.1.1.10", level: 4, parent: E7_1_1,
  pcf_id: 21639,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("settle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: People, words: "an employee's time at the business, from joining to leaving" }, {
    does: proposed([{ record: TeamPlan }, { record: Values }], TEMPLATE_DRAFT),
    made_of: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    behaves: proposed({ record: EmployeeSurveyResponse }, TEMPLATE_DRAFT),
    limits: proposed({ record: Constraints }, TEMPLATE_DRAFT),
    why: proposed({ record: Values }, TEMPLATE_DRAFT),
    shown_by: proposed({ computed: EngagementAndRetentionIndicatorsComputation, from: E7_5_1_7 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TeamPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: Values, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support engagement", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
