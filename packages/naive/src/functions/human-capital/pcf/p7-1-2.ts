// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_1, E7_1_1_5, E7_1_2, E7_1_2_1, E7_1_2_2, E7_1_2_11, E7_1_3_1, E7_2_2_6, E7_3_4_7, E7_4_4, E7_5_1_3, E7_5_1_7, E7_5_2, E7_6_1, E7_6_2, E7_7_2, E7_8_2 } from "./handles.ts";
import { E9_5_2 } from "../../finance/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VERB_CLASS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, ChangeTemplate, ClassificationTemplate, DecisionTemplate, DesignTemplate, OrganizationStructure, PerformanceTemplate, PlanTemplate, PolicyTemplate, ProcessTemplate, ProgramTemplate, RoleTemplate, StrategyTemplate } from "../../metamodel/head-nouns.ts";
import { AgentCapability } from "../../../records/types/agent-capability.record.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { InternalTerms } from "../../../records/types/internal-terms.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { OrgUnit } from "../../../records/types/org-unit.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Role } from "../../../records/types/role.record.ts";
import { Skill } from "../../../records/types/skill.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { Team } from "../../../records/types/team.record.ts";
import { TrainingPlan } from "../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../records/types/training-record.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ChannelYieldComputation = owed("channel-yield", "computation", "a computation with no module yet");
const EngagementAndRetentionIndicatorsComputation = owed("engagement-and-retention-indicators", "computation", "a computation with no module yet");
const HrCostComputation = owed("hr-cost", "computation", "a computation with no module yet");
const HrObjectiveRealizationComputation = owed("hr-objective-realization", "computation", "a computation with no module yet");
const LearningEvaluationComputation = owed("learning-evaluation", "computation", "a computation with no module yet");
const ObjectivePerformanceComputation = owed("objective-performance", "computation", "a computation with no module yet");
const PayComparisonComputation = owed("pay-comparison", "computation", "a computation with no module yet");
const PolicyPracticeGapsComputation = owed("policy-practice-gaps", "computation", "a computation with no module yet");
const SurveyScoreComputation = owed("survey-score", "computation", "a computation with no module yet");
const WorkforceProgramsDecision = owed("workforce-programs", "decision", "a decision kind with no module yet", "workforce programs");
const CompensationPlan = owed("compensation-plan", "record-type", "the function views name it; its schema is not built");
const EmployeeCase = owed("employee-case", "record-type", "the function views name it; its schema is not built");
const JobRequisition = owed("job-requisition", "record-type", "the function views name it; its schema is not built");
const PerformanceReview = owed("performance-review", "record-type", "the function views name it; its schema is not built");
const PolicyPracticeGaps = owed("policy-practice-gaps", "record-type", "a derived record type with no module yet");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const PlanCostInBudgetRequest = owed("plan-cost-in-budget", "request", "a request kind with no module yet", "plan cost in budget");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const HumanCapitalAgent = owed("human-capital-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const OrganizationalDesignDecided = owed("organizational-design-decided", "trigger", "an event with no module yet", "Strategy decides an organizational design");
const TeamPlanAccepted = owed("team-plan-accepted", "trigger", "an event with no module yet", "the team plan is accepted");

// APQC PCF 8.0, element 17045, name: "Develop and implement workforce planning, policies, and strategies"
// APQC PCF 8.0, element 17045, definition: "Creating and executing strategies and policies for smooth administration of workforce. Determine and gather skill requirements. Plan the requirements for employee resourcing per unit. Create compensation, succession, HR program, and employee diversity plans. Develop and administer policies for HR. Develop benefits for employees. Create models for work force strategies."
// Ours, printed from the slots below, name: "Develop and carry out the plan for staffing the business and supporting its people"
// Ours, printed from the slots below, definition: "Develop and carry out the plan for staffing the business and supporting its people, so that those who work on staffing the business and supporting its people reach one result by a date, and each knows their part. The result it is meant to reach is stated by the goal record. The work that gets there is stated by the team plan record and the workforce programs decision. Who does each part is stated by the team plan record. By when each part is done is stated by the team plan record. The money and hours it may use are stated by the budget record and hr cost, which activity 7.1.1.5 computes. What it takes for granted is stated by nothing, because no record says what the staffing plan takes for granted. Whether it is on course is seen from hr objective realization, which activity 7.1.3.1 computes. It is approved only by the decision rights record. Its other object is the policy on how people are hired, paid and supported, so that every case of how people are hired, paid and supported is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from policy practice gaps, which activity 7.1.2.11 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. Its other object is the strategy for attracting, rewarding and developing people, so that the separate choices about attracting, rewarding and developing people pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the budget record and the constraints record. The approach chosen is stated by the workforce programs decision. What it chooses not to do is stated by the workforce programs decision. Why it should work is stated by the workforce programs decision. Whether it works is seen from engagement and retention indicators, which activity 7.5.1.7 computes. It is settled, and changed, only by the decision rights record. It starts when the team plan is accepted or Strategy decides an organizational design. It reads the goal, constraints, people, budget, money summary, policy and job requisition records. It is held to the decision rights, delegation and internal terms records. The human capital agent performs it. It writes the team plan, org unit, team, role and policy records. It records the workforce programs decision. It raises a request to plan cost in budget. It computes policy practice gaps."
export const e7_1_2: Element = {
  id: "7.1.2", level: 3, parent: E7_1,
  pcf_id: 17045,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("develop and carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: TeamPlan, words: "staffing the business and supporting its people" }, {
    result: proposed({ record: Goal }, TEMPLATE_DRAFT),
    work: proposed([{ record: TeamPlan }, { decision: WorkforceProgramsDecision }], TEMPLATE_DRAFT),
    who: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    cost: proposed([{ record: Budget }, { computed: HrCostComputation, from: E7_1_1_5 }], TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what the staffing plan takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ computed: HrObjectiveRealizationComputation, from: E7_1_3_1 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(PolicyTemplate, { of: Policy, words: "how people are hired, paid and supported" }, {
      rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
      binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
      limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
      exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
      breach: proposed({ computed: PolicyPracticeGapsComputation, from: E7_1_2_11 }, TEMPLATE_DRAFT),
      settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
      review: proposed({ record: Policy }, TEMPLATE_DRAFT),
    }),
    objectOf(StrategyTemplate, { of: WorkforceProgramsDecision, words: "attracting, rewarding and developing people" }, {
      end: proposed({ record: Goal }, TEMPLATE_DRAFT),
      obstacle: proposed([{ record: Budget }, { record: Constraints }], TEMPLATE_DRAFT),
      approach: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
      gives_up: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
      grounds: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
      progress: proposed({ computed: EngagementAndRetentionIndicatorsComputation, from: E7_5_1_7 }, TEMPLATE_DRAFT),
      settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: TeamPlan, type: "stored", place: "inside" },
    { record: OrgUnit, type: "stored", place: "inside" },
    { record: Team, type: "stored", place: "inside" },
    { record: Role, type: "stored", place: "inside" },
    { record: WorkforceProgramsDecision, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: PolicyPracticeGaps, type: "computed", place: "inside", by: PolicyPracticeGapsComputation },
    { record: PlanCostInBudgetRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: People, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Policy, place: "inside" },
    { record: JobRequisition, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: Delegation, source: BUSINESS },
    { ref: InternalTerms, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: TeamPlanAccepted },
    { kind: "event", ref: OrganizationalDesignDecided },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E7_6_1,"kind":"control"},{"to":E7_4_4,"kind":"control"},{"to":E7_6_2,"kind":"control"},{"to":E7_7_2,"kind":"control"},{"to":E9_5_2,"kind":"control"},{"to":E7_5_2,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 21693, name: "Perform strategic workforce planning"
// APQC PCF 8.0, element 21693, definition: "Evaluating the current and future skill requirements of the organization with regard to the overall corporate strategy of the organization and market conditions. Identify and establish the minimum skills needed for the requisite HR needs."
// Ours, printed from the slots below, name: "Make the plan for the people and skills the business will need"
// Ours, printed from the slots below, definition: "Make the plan for the people and skills the business will need, so that those who work on the people and skills the business will need reach one result by a date, and each knows their part. The result it is meant to reach is stated by the goal record. The work that gets there is stated by the team plan record. Who does each part is stated by the team plan record. By when each part is done is stated by the team plan record. The money and hours it may use are stated by hr cost, which activity 7.1.1.5 computes. What it takes for granted is stated by nothing, because no record says what the forecast of people needed takes for granted. Whether it is on course is seen from the people record. It is approved only by the decision rights record. It starts when the team plan is accepted or Strategy decides an organizational design. It reads the team plan, goal, constraints and people records. It is held to the decision rights, delegation and internal terms records. The human capital agent performs it. It writes the team plan record."
export const e7_1_2_1: Element = {
  id: "7.1.2.1", level: 4, parent: E7_1_2,
  pcf_id: 21693,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: TeamPlan, words: "the people and skills the business will need" }, {
    result: proposed({ record: Goal }, TEMPLATE_DRAFT),
    work: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    who: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    cost: proposed({ computed: HrCostComputation, from: E7_1_1_5 }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what the forecast of people needed takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: People }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TeamPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21640, name: "Develop and manage strategic workforce planning framework"
// APQC PCF 8.0, element 21640, definition: "Defining and maintaining the structure, principles, and approaches used to assess workforce supply and demand, capabilities, and gaps over the strategic planning horizon."
// Ours, printed from the slots below, name: "Develop and keep up the process for working out which people and skills will be needed"
// Ours, printed from the slots below, definition: "Develop and keep up the process for working out which people and skills will be needed, so that working out which people and skills will be needed comes out the same way each time, whoever does the work. What starts it is stated by the goal record. What it takes in is stated by the goal record and the people record. The steps are stated by nothing, because the steps for working out who will be needed are not written down yet. The rules it is held to are stated by the constraints record. What comes out is stated by the team plan record. Whether it goes right is seen from hr objective realization, which activity 7.1.3.1 computes. Who answers for it is stated by the team plan record. It starts when the team plan is accepted or Strategy decides an organizational design. It reads the goal and constraints records. It is held to the decision rights, delegation and internal terms records. The human capital agent performs it. It writes the team plan record."
export const e7_1_2_1_1: Element = {
  id: "7.1.2.1.1", level: 5, parent: E7_1_2_1,
  pcf_id: 21640,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("develop and keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: TeamPlan, words: "working out which people and skills will be needed" }, {
    start: proposed({ record: Goal }, TEMPLATE_DRAFT),
    uses: proposed([{ record: Goal }, { record: People }], TEMPLATE_DRAFT),
    steps: proposed({ none: "the steps for working out who will be needed are not written down yet" }, TEMPLATE_DRAFT),
    rules: proposed({ record: Constraints }, TEMPLATE_DRAFT),
    result: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    watched: proposed({ computed: HrObjectiveRealizationComputation, from: E7_1_3_1 }, TEMPLATE_DRAFT),
    owner: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TeamPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Constraints, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to assess workforce supply and demand , capabilities , and gaps over the strategic planning horizon", DEFINITION_CUE, 0.78),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10424, name: "Perform business unit workforce planning"
// APQC PCF 8.0, element 10424, definition: "Determining the requirements for employees and the need for employee resourcing for each unit/function. Lay out a plan detailing employee resourcing requirements of individual functions and the organization as a whole."
// Ours, printed from the slots below, name: "Make the plan for the people each unit needs"
// Ours, printed from the slots below, definition: "Make the plan for the people each unit needs, so that those who work on the people each unit needs reach one result by a date, and each knows their part. The result it is meant to reach is stated by the org unit record. The work that gets there is stated by the team plan record. Who does each part is stated by the org unit record. By when each part is done is stated by the team plan record. The money and hours it may use are stated by the budget record. What it takes for granted is stated by nothing, because no record says what the plan of one unit takes for granted. Whether it is on course is seen from the org unit record. It is approved only by the decision rights record. It starts when the team plan is accepted or Strategy decides an organizational design. It reads the people and org unit records. It is held to the decision rights, delegation and internal terms records. The human capital agent performs it. It writes the team plan record."
export const e7_1_2_1_2: Element = {
  id: "7.1.2.1.2", level: 5, parent: E7_1_2_1,
  pcf_id: 10424,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: OrgUnit, words: "the people each unit needs" }, {
    result: proposed({ record: OrgUnit }, TEMPLATE_DRAFT),
    work: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    who: proposed({ record: OrgUnit }, TEMPLATE_DRAFT),
    dates: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what the plan of one unit takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: OrgUnit }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TeamPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: OrgUnit, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21641, name: "Advise business in implementing strategic workforce planning"
// APQC PCF 8.0, element 21641, definition: "Providing guidance and expertise to business leaders on applying the strategic workforce planning framework to inform workforce decisions, plans, and initiatives."
// Ours, printed from the slots below, name: "Advise on the decision about how each unit staffs its work"
// Ours, printed from the slots below, definition: "Advise on the decision about how each unit staffs its work, so that the choice about how each unit staffs its work is made once, by the one who may make it, for reasons that can be read later. The question is stated by the team plan record. What could be chosen is stated by the agent capability record and the team plan record. The options are judged by the goal record and the constraints record. What is known about each option is stated by the org unit record and the agent capability record. Who may decide is stated by the decision rights record. What follows from it is stated by the team plan record. It starts when the team plan is accepted or Strategy decides an organizational design. It reads the team plan and goal records. It is held to the decision rights, delegation and internal terms records. The human capital agent performs it. It writes the team plan record."
export const e7_1_2_1_3: Element = {
  id: "7.1.2.1.3", level: 5, parent: E7_1_2_1,
  pcf_id: 21641,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("advise on", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: OrgUnit, words: "how each unit staffs its work" }, {
    question: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    options: proposed([{ record: AgentCapability }, { record: TeamPlan }], TEMPLATE_DRAFT),
    criteria: proposed([{ record: Goal }, { record: Constraints }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: OrgUnit }, { record: AgentCapability }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TeamPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to inform workforce decisions , plans , and initiatives", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21642, name: "Partner with the business to execute workforce plan"
// APQC PCF 8.0, element 21642, definition: "Collaborating with business leaders to translate workforce plans into actionable initiatives and to support execution of agreed workforce actions."
// Ours, printed from the slots below, name: "Carry out each change to a unit's staffing"
// Ours, printed from the slots below, definition: "Carry out each change to a unit's staffing, so that a unit's staffing is altered on purpose, and what depended on the old way still works. What is altered is stated by the team plan record and the org unit record. Why it is made is stated by the team plan record. Whom and what it touches is stated by the org unit record. What could go wrong is stated by nothing, because no record says what could go wrong when the staffing of a unit changes. How it is undone is stated by nothing, because no record says how a change of staffing is undone. It is approved only by the decision rights record. That it took hold is shown by the people record. It starts when the team plan is accepted or Strategy decides an organizational design. It reads the team plan and org unit records. It is held to the decision rights, delegation and internal terms records. The human capital agent performs it. It writes the team plan record."
export const e7_1_2_1_4: Element = {
  id: "7.1.2.1.4", level: 5, parent: E7_1_2_1,
  pcf_id: 21642,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: OrgUnit, words: "a unit's staffing" }, {
    from_to: proposed([{ record: TeamPlan }, { record: OrgUnit }], TEMPLATE_DRAFT),
    reason: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    touches: proposed({ record: OrgUnit }, TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when the staffing of a unit changes" }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record says how a change of staffing is undone" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: People }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TeamPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: OrgUnit, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support execution of agreed workforce actions", DEFINITION_CUE, 0.86, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21643, name: "Monitor and adjust strategic workforce plan"
// APQC PCF 8.0, element 21643, definition: "Tracking workforce outcomes and changes in business needs to update workforce plans and address emerging gaps, risks, or opportunities."
// Ours, printed from the slots below, name: "Track and correct the performance of the workforce plan"
// Ours, printed from the slots below, definition: "Track and correct the performance of the workforce plan, so that where the workforce plan falls short is seen while there is still time to act. What was expected is stated by the team plan record. What happened is stated by the people record. How far apart the two are is hr objective realization, which activity 7.1.3.1 computes. Why they differ is stated by nothing, because no record says why the workforce plan was not met. What is done about it is stated by the team plan record. It starts when the team plan is accepted or Strategy decides an organizational design. It reads the team plan, goal and people records. It is held to the decision rights, delegation and internal terms records. The human capital agent performs it. It writes the team plan record."
export const e7_1_2_1_5: Element = {
  id: "7.1.2.1.5", level: 5, parent: E7_1_2_1,
  pcf_id: 21643,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("track and correct", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: TeamPlan, words: "the workforce plan" }, {
    expected: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    happened: proposed({ record: People }, TEMPLATE_DRAFT),
    gap: proposed({ computed: HrObjectiveRealizationComputation, from: E7_1_3_1 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why the workforce plan was not met" }, TEMPLATE_DRAFT),
    answer: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TeamPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: Goal, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to update workforce plans and address emerging gaps , risks , or opportunities", DEFINITION_CUE, 0.91),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10425, name: "Develop total compensation and rewards strategy"
// APQC PCF 8.0, element 10425, definition: "Designing a plan that specifies the combination of wages, salaries, and benefits the employees receive in exchange for work. Define the total amount of compensation, in addition to the manner in which the compensation is paid and the purposes for which employees can receive bonuses, salary increases, incentives and non-monetary rewards."
// Ours, printed from the slots below, name: "Develop the strategy for everything people are given for their work"
// Ours, printed from the slots below, definition: "Develop the strategy for everything people are given for their work, so that the separate choices about everything people are given for their work pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the budget record and the money summary record. The approach chosen is stated by the workforce programs decision. What it chooses not to do is stated by the workforce programs decision. Why it should work is stated by the workforce programs decision. Whether it works is seen from engagement and retention indicators, which activity 7.5.1.7 computes and pay comparison, which activity 7.5.1.3 computes. It is settled, and changed, only by the decision rights record. It starts when the team plan record is written. It reads the goal, team plan, budget and money summary records. It is held to the decision rights and delegation records. The founder performs it. It records the workforce programs decision."
export const e7_1_2_2: Element = {
  id: "7.1.2.2", level: 4, parent: E7_1_2,
  pcf_id: 10425,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: CompensationPlan, words: "everything people are given for their work" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed([{ record: Budget }, { record: MoneySummary }], TEMPLATE_DRAFT),
    approach: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    grounds: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    progress: proposed([{ computed: EngagementAndRetentionIndicatorsComputation, from: E7_5_1_7 }, { computed: PayComparisonComputation, from: E7_5_1_3 }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkforceProgramsDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E7_1_2 },
    { ref: Delegation, source: E7_1_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21644, name: "Establish wages, salaries, and benefits strategy"
// APQC PCF 8.0, element 21644, definition: "Defining the strategic approach for wages, salaries, and benefits to support workforce attraction, retention, performance, and alignment with organizational objectives and market conditions."
// Ours, printed from the slots below, name: "Set the strategy for wages, salaries and benefits"
// Ours, printed from the slots below, definition: "Set the strategy for wages, salaries and benefits, so that the separate choices about wages, salaries and benefits pull the same way. The goal it serves is stated by the goal record and the team plan record. What stands in the way is stated by the budget record and the money summary record. The approach chosen is stated by the workforce programs decision. What it chooses not to do is stated by the workforce programs decision. Why it should work is stated by the workforce programs decision. Whether it works is seen from pay comparison, which activity 7.5.1.3 computes. It is settled, and changed, only by the decision rights record. It starts when the team plan record is written. It reads the goal, team plan, budget and money summary records. It is held to the decision rights and delegation records. The founder performs it. It records the workforce programs decision."
export const e7_1_2_2_1: Element = {
  id: "7.1.2.2.1", level: 5, parent: E7_1_2_2,
  pcf_id: 21644,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: CompensationPlan, words: "wages, salaries and benefits" }, {
    end: proposed([{ record: Goal }, { record: TeamPlan }], TEMPLATE_DRAFT),
    obstacle: proposed([{ record: Budget }, { record: MoneySummary }], TEMPLATE_DRAFT),
    approach: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    grounds: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    progress: proposed({ computed: PayComparisonComputation, from: E7_5_1_3 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkforceProgramsDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E7_1_2_2 },
    { ref: Delegation, source: E7_1_2_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support workforce attraction", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10210, name: "Establish incentive strategy"
// APQC PCF 8.0, element 10210, definition: "Creating a scheme of rewards and recognition for employees to promote a results-based culture. Create specific incentives to reach desired outcomes, such as landing key clients, growing the customer base, providing exceptional servicing, and increasing profit margins."
// Ours, printed from the slots below, name: "Set the strategy for bonuses and other incentives"
// Ours, printed from the slots below, definition: "Set the strategy for bonuses and other incentives, so that the separate choices about bonuses and other incentives pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the budget record and the money summary record. The approach chosen is stated by the workforce programs decision. What it chooses not to do is stated by the workforce programs decision. Why it should work is stated by the workforce programs decision. Whether it works is seen from objective performance, which activity 1.2.6.3 computes. It is settled, and changed, only by the decision rights record. It starts when the team plan record is written. It reads the goal and budget records. It is held to the decision rights and delegation records. The founder performs it. It records the workforce programs decision."
export const e7_1_2_2_2: Element = {
  id: "7.1.2.2.2", level: 5, parent: E7_1_2_2,
  pcf_id: 10210,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: CompensationPlan, words: "bonuses and other incentives" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed([{ record: Budget }, { record: MoneySummary }], TEMPLATE_DRAFT),
    approach: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    grounds: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    progress: proposed({ computed: ObjectivePerformanceComputation }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkforceProgramsDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E7_1_2_2 },
    { ref: Delegation, source: E7_1_2_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("for employees to promote a results - based culture", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21645, name: "Establish a severance pay strategy"
// APQC PCF 8.0, element 21645, definition: "Defining the approach to severance pay, including principles and guidelines, to support workforce transitions while managing financial, legal, and reputational considerations."
// Ours, printed from the slots below, name: "Set the strategy for severance pay"
// Ours, printed from the slots below, definition: "Set the strategy for severance pay, so that the separate choices about severance pay pull the same way. The goal it serves is stated by nothing, because no record says what severance pay is meant to achieve. What stands in the way is stated by the budget record and the obligation record. The approach chosen is stated by the workforce programs decision. What it chooses not to do is stated by the workforce programs decision. Why it should work is stated by the workforce programs decision. Whether it works is seen from nothing, because no reading says whether severance pay does what it is for. It is settled, and changed, only by the decision rights record. It starts when the team plan record is written. It reads the budget and money summary records. It is held to the decision rights and delegation records. The founder performs it. It records the workforce programs decision."
export const e7_1_2_2_3: Element = {
  id: "7.1.2.2.3", level: 5, parent: E7_1_2_2,
  pcf_id: 21645,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: CompensationPlan, words: "severance pay" }, {
    end: proposed({ none: "no record says what severance pay is meant to achieve" }, TEMPLATE_DRAFT),
    obstacle: proposed([{ record: Budget }, { record: Obligation }], TEMPLATE_DRAFT),
    approach: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    grounds: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    progress: proposed({ none: "no reading says whether severance pay does what it is for" }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkforceProgramsDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E7_1_2_2 },
    { ref: Delegation, source: E7_1_2_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support workforce transitions while managing financial", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10426, name: "Develop succession plan"
// APQC PCF 8.0, element 10426, definition: "Creating and implementing the plan for continuation of key positions within the organization. Identify internal people with the potential to fill key business leadership positions. Provide critical development experiences to employees who can move into important roles. Engage leaders to support the development of high-potential leaders."
// Ours, printed from the slots below, name: "Develop the plan for who takes over each key role"
// Ours, printed from the slots below, definition: "Develop the plan for who takes over each key role, so that those who work on who takes over each key role reach one result by a date, and each knows their part. The result it is meant to reach is stated by the team plan record. The work that gets there is stated by the training plan record. Who does each part is stated by the team plan record. By when each part is done is stated by the training plan record. The money and hours it may use are stated by the training plan record. What it takes for granted is stated by nothing, because no record says what the plan for who takes over takes for granted. Whether it is on course is seen from the training record. It is approved only by the decision rights record. It starts when the team plan is accepted or Strategy decides an organizational design. It reads the team plan and people records. It is held to the decision rights, delegation and internal terms records. The human capital agent performs it. It writes the team plan record."
export const e7_1_2_3: Element = {
  id: "7.1.2.3", level: 4, parent: E7_1_2,
  pcf_id: 10426,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PlanTemplate, { of: TeamPlan, words: "who takes over each key role" }, {
    result: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    work: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    who: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    cost: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what the plan for who takes over takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TeamPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16938, name: "Develop high performers/leadership programs"
// APQC PCF 8.0, element 16938, definition: "Creating a program that incorporates incentives and compensation put forth by the organization to recognize high performing workers and excellence in leadership."
// Ours, printed from the slots below, name: "Develop the program for recognizing top performers and leaders"
// Ours, printed from the slots below, definition: "Develop the program for recognizing top performers and leaders, so that the separate work on recognizing top performers and leaders adds up to one lasting benefit. The benefit it serves is stated by the goal record. The work it holds together is stated by the workforce programs decision. Who takes part is stated by the performance review record. The rules it runs by are stated by the workforce programs decision. The money it may use is stated by the budget record. Whether the benefit comes is seen from engagement and retention indicators, which activity 7.5.1.7 computes. It is changed or ended only by the decision rights record. It starts when the team plan is accepted or Strategy decides an organizational design. It reads the goal, people and budget records. It is held to the decision rights and delegation records. The founder performs it. It records the workforce programs decision."
export const e7_1_2_4: Element = {
  id: "7.1.2.4", level: 4, parent: E7_1_2,
  pcf_id: 16938,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProgramTemplate, { of: PerformanceReview, words: "recognizing top performers and leaders" }, {
    benefit: proposed({ record: Goal }, TEMPLATE_DRAFT),
    work: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    members: proposed({ record: PerformanceReview }, TEMPLATE_DRAFT),
    rules: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    progress: proposed({ computed: EngagementAndRetentionIndicatorsComputation, from: E7_5_1_7 }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkforceProgramsDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: People, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E7_1_2 },
    { ref: Delegation, source: E7_1_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to recognize high performing workers and excellence in leadership", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10427, name: "Develop diversity, equity, and inclusion plan"
// APQC PCF 8.0, element 10427, definition: "Creating and implementing the plan for ensuring a diverse work force. Develop and hire employees with varying characteristics including, but not limited to, religious and political beliefs, gender, ethnicity, education, socioeconomic background, sexual orientation, and geographic location."
// Ours, printed from the slots below, name: "Develop the plan for a diverse workforce that is treated fairly"
// Ours, printed from the slots below, definition: "Develop the plan for a diverse workforce that is treated fairly, so that those who work on a diverse workforce that is treated fairly reach one result by a date, and each knows their part. The result it is meant to reach is stated by the workforce programs decision. The work that gets there is stated by the workforce programs decision. Who does each part is stated by nothing, because no record says who does each part of the diversity plan. By when each part is done is stated by nothing, because no record gives the dates of the diversity plan. The money and hours it may use are stated by the budget record. What it takes for granted is stated by nothing, because no record says what the diversity plan takes for granted. Whether it is on course is seen from the job requisition record. It is approved only by the decision rights record. It starts when the team plan is accepted or Strategy decides an organizational design. It reads the people and policy records. It is held to the decision rights and delegation records. The founder performs it. It records the workforce programs decision."
export const e7_1_2_5: Element = {
  id: "7.1.2.5", level: 4, parent: E7_1_2,
  pcf_id: 10427,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PlanTemplate, { of: WorkforceProgramsDecision, words: "a diverse workforce that is treated fairly" }, {
    result: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    work: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    who: proposed({ none: "no record says who does each part of the diversity plan" }, TEMPLATE_DRAFT),
    dates: proposed({ none: "no record gives the dates of the diversity plan" }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what the diversity plan takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkforceProgramsDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Policy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E7_1_2 },
    { ref: Delegation, source: E7_1_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21433, name: "Implement diversity, equity, and inclusion plan"
// APQC PCF 8.0, element 21433, definition: "Execution of diversity, equity, and inclusion plans within an organization. Often called a DEI plan."
// Ours, printed from the slots below, name: "Run the process for putting the diversity plan into practice when hiring"
// Ours, printed from the slots below, definition: "Run the process for putting the diversity plan into practice when hiring, so that putting the diversity plan into practice when hiring comes out the same way each time, whoever does the work. What starts it is stated by the workforce programs decision. What it takes in is stated by the workforce programs decision and the job requisition record. The steps are stated by nothing, because the steps for carrying out the diversity plan are not written down yet. The rules it is held to are stated by the workforce programs decision and the policy record. What comes out is stated by the job requisition record. Whether it goes right is seen from channel yield, which activity 7.2.2.6 computes. Who answers for it is stated by nothing, because no record says who carries out the diversity plan. It starts when the workforce programs decision is taken. It reads the job requisition and workforce programs records. It is held to the decision rights, delegation and internal terms records. The human capital agent performs it."
export const e7_1_2_6: Element = {
  id: "7.1.2.6", level: 4, parent: E7_1_2,
  pcf_id: 21433,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.53), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: JobRequisition, words: "putting the diversity plan into practice when hiring" }, {
    start: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    uses: proposed([{ decision: WorkforceProgramsDecision }, { record: JobRequisition }], TEMPLATE_DRAFT),
    steps: proposed({ none: "the steps for carrying out the diversity plan are not written down yet" }, TEMPLATE_DRAFT),
    rules: proposed([{ decision: WorkforceProgramsDecision }, { record: Policy }], TEMPLATE_DRAFT),
    result: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    watched: proposed({ computed: ChannelYieldComputation, from: E7_2_2_6 }, TEMPLATE_DRAFT),
    owner: proposed({ none: "no record says who carries out the diversity plan" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: hole("the approved text puts counts on each requisition, and the process's outputs list neither the requisition nor the counts"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([
    { record: JobRequisition, place: "inside" },
    { record: WorkforceProgramsDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11623, name: "Design talent acquisition program"
// APQC PCF 8.0, element 11623, definition: "Developing a program to entice prospective resources to engage with the organization for a position of employment."
// Ours, printed from the slots below, name: "Design the program for attracting people to work for the business"
// Ours, printed from the slots below, definition: "Design the program for attracting people to work for the business, so that the separate work on attracting people to work for the business adds up to one lasting benefit. The benefit it serves is stated by the team plan record. The work it holds together is stated by the workforce programs decision. Who takes part is stated by the stakeholder profile record. The rules it runs by are stated by the workforce programs decision. The money it may use is stated by the budget record. Whether the benefit comes is seen from channel yield, which activity 7.2.2.6 computes. It is changed or ended only by the decision rights record. It starts when the team plan record is written. It reads the team plan and budget records. It is held to the decision rights and delegation records. The founder performs it. It records the workforce programs decision."
export const e7_1_2_7: Element = {
  id: "7.1.2.7", level: 4, parent: E7_1_2,
  pcf_id: 11623,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("design", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProgramTemplate, { of: StakeholderProfile, words: "attracting people to work for the business" }, {
    benefit: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    work: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    members: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    rules: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    progress: proposed({ computed: ChannelYieldComputation, from: E7_2_2_6 }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkforceProgramsDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E7_1_2 },
    { ref: Delegation, source: E7_1_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to entice prospective resources to engage with the organization for a position of employment", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11622, name: "Design talent development program"
// APQC PCF 8.0, element 11622, definition: "Identifying skills, knowledge, and attributes that need enhancement in order to perform a job. Develop the appropriate training programs. These programs can be computer-based, classroom, or on-the-job training, etc."
// Ours, printed from the slots below, name: "Design the program for building the skills people need for their jobs"
// Ours, printed from the slots below, definition: "Design the program for building the skills people need for their jobs, so that the separate work on building the skills people need for their jobs adds up to one lasting benefit. The benefit it serves is stated by the team plan record. The work it holds together is stated by the workforce programs decision. Who takes part is stated by the people record. The rules it runs by are stated by the workforce programs decision. The money it may use is stated by the budget record. Whether the benefit comes is seen from learning evaluation, which activity 7.3.4.7 computes. It is changed or ended only by the decision rights record. It starts when the team plan record is written. It reads the team plan, people and budget records. It is held to the decision rights and delegation records. The founder performs it. It records the workforce programs decision."
export const e7_1_2_8: Element = {
  id: "7.1.2.8", level: 4, parent: E7_1_2,
  pcf_id: 11622,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("design", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProgramTemplate, { of: Skill, words: "building the skills people need for their jobs" }, {
    benefit: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    work: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    members: proposed({ record: People }, TEMPLATE_DRAFT),
    rules: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    progress: proposed({ computed: LearningEvaluationComputation, from: E7_3_4_7 }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkforceProgramsDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: People, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E7_1_2 },
    { ref: Delegation, source: E7_1_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10428, name: "Develop other HR programs"
// APQC PCF 8.0, element 10428, definition: "Creating HR programs and services such as employee engagements programs to promote positive employee behavior. Create a variety of programs and services to support employees' professional and personal needs at work and at home."
// Ours, printed from the slots below, name: "Develop the program for any other support people need at work or at home"
// Ours, printed from the slots below, definition: "Develop the program for any other support people need at work or at home, so that the separate work on any other support people need at work or at home adds up to one lasting benefit. The benefit it serves is stated by the goal record. The work it holds together is stated by the workforce programs decision. Who takes part is stated by the people record. The rules it runs by are stated by the workforce programs decision. The money it may use is stated by the budget record. Whether the benefit comes is seen from survey score, which process 7.8.2 computes. It is changed or ended only by the decision rights record. It starts when the team plan is accepted or Strategy decides an organizational design. It reads the goal, people and budget records. It is held to the decision rights and delegation records. The founder performs it. It records the workforce programs decision."
export const e7_1_2_9: Element = {
  id: "7.1.2.9", level: 4, parent: E7_1_2,
  pcf_id: 10428,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProgramTemplate, { of: People, words: "any other support people need at work or at home" }, {
    benefit: proposed({ record: Goal }, TEMPLATE_DRAFT),
    work: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    members: proposed({ record: People }, TEMPLATE_DRAFT),
    rules: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    progress: proposed({ computed: SurveyScoreComputation, from: E7_8_2 }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkforceProgramsDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: People, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E7_1_2 },
    { ref: Delegation, source: E7_1_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support employees ' professional", DEFINITION_CUE, 0.89),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10429, name: "Develop HR policies"
// APQC PCF 8.0, element 10429, definition: "Creating rules and regulations that govern the HR function. Develop a policy plan that serves as a guideline for setting rules and regulations that help in achieving the HR goals and objectives."
// Ours, printed from the slots below, name: "Write the policy on hiring, paying and managing people"
// Ours, printed from the slots below, definition: "Write the policy on hiring, paying and managing people, so that every case of hiring, paying and managing people is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from policy practice gaps, which activity 7.1.2.11 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. It starts when the team plan is accepted or Strategy decides an organizational design. It reads the goal, constraints and policy records. It is held to the decision rights record. The human capital agent performs it. It writes the policy record."
export const e7_1_2_10: Element = {
  id: "7.1.2.10", level: 4, parent: E7_1_2,
  pcf_id: 10429,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: People, words: "hiring, paying and managing people" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: PolicyPracticeGapsComputation, from: E7_1_2_11 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Policy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E7_1_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10430, name: "Administer HR policies"
// APQC PCF 8.0, element 10430, definition: "Ensuring rules and regulations are followed and are flexible enough to accommodate indispensable deviations."
// Ours, printed from the slots below, name: "Carry out the assessment of day-to-day practice under the HR policies"
// Ours, printed from the slots below, definition: "Carry out the assessment of day-to-day practice under the HR policies, so that whether day-to-day practice under the HR policies is good enough is known from evidence, and something is done about it. What is looked at is stated by the people record. It is held against the policy record. The evidence is stated by the people record and the employee case record. What was found is stated by policy practice gaps, which activity 7.1.2.11 computes. Who judges is stated by the decision rights record. What is done about it is stated by the policy exception record. It starts when the policy record is written. It reads the policy and people records. It is held to the decision rights, delegation and internal terms records. The human capital agent performs it. It computes policy practice gaps."
export const e7_1_2_11: Element = {
  id: "7.1.2.11", level: 4, parent: E7_1_2,
  pcf_id: 10430,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Policy, words: "day-to-day practice under the HR policies" }, {
    of: proposed({ record: People }, TEMPLATE_DRAFT),
    against: proposed({ record: Policy }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: People }, { record: EmployeeCase }], TEMPLATE_DRAFT),
    found: proposed({ computed: PolicyPracticeGapsComputation, from: E7_1_2_11 }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PolicyPracticeGaps, type: "computed", place: "inside", by: PolicyPracticeGapsComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Policy, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to accommodate indispensable deviations", DEFINITION_CUE, 0.7, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10431, name: "Plan employee benefits"
// APQC PCF 8.0, element 10431, definition: "Planning benefits in kind (also called fringe benefits, perquisites, or perks). Include various types of non-wage compensations provided to employees in addition to normal wages or salaries."
// Ours, printed from the slots below, name: "Make the decision about which benefits to offer on top of pay"
// Ours, printed from the slots below, definition: "Make the decision about which benefits to offer on top of pay, so that the choice about which benefits to offer on top of pay is made once, by the one who may make it, for reasons that can be read later. The question is stated by the workforce programs decision. What could be chosen is stated by the workforce programs decision. The options are judged by the budget record and the money summary record. What is known about each option is stated by the people record and pay comparison, which activity 7.5.1.3 computes. Who may decide is stated by the decision rights record. What follows from it is stated by the compensation plan record. It starts when the team plan is accepted or Strategy decides an organizational design. It reads the people, budget and money summary records. It is held to the decision rights and delegation records. The founder performs it. It records the workforce programs decision."
export const e7_1_2_12: Element = {
  id: "7.1.2.12", level: 4, parent: E7_1_2,
  pcf_id: 10431,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: CompensationPlan, words: "which benefits to offer on top of pay" }, {
    question: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Budget }, { record: MoneySummary }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: People }, { computed: PayComparisonComputation, from: E7_5_1_3 }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkforceProgramsDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E7_1_2 },
    { ref: Delegation, source: E7_1_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10433, name: "Develop workforce strategy models"
// APQC PCF 8.0, element 10433, definition: "Creating and implementing models for effectively strategizing the work force of the organization. Develop a model that specifies the organization's overall approach for maximizing the performance of its work force by defining the goals, objectives, and expectations of the work force. Manage all aspects of performance required for the work force to function, including recruitment, selection, retention, and professional development."
// Ours, printed from the slots below, name: "Develop the design of a workforce of agents, contractors and employees"
// Ours, printed from the slots below, definition: "Develop the design of a workforce of agents, contractors and employees, so that whoever makes a workforce of agents, contractors and employees knows what to make, and it does what it is for once made. What it must do is stated by the goal record. Its parts, and how they fit, are stated by the team plan record. How it behaves in use is stated by nothing, because no record says how a workforce of each shape works in practice. What it must stay within is stated by the constraints record and the money summary record. Why this was chosen is stated by the team plan record. That it works is shown by hr objective realization, which activity 7.1.3.1 computes. It is approved only by the decision rights record. It starts when the team plan is accepted or Strategy decides an organizational design. It reads the goal, constraints and money summary records. It is held to the decision rights, delegation and internal terms records. The human capital agent performs it. It writes the team plan record."
export const e7_1_2_13: Element = {
  id: "7.1.2.13", level: 4, parent: E7_1_2,
  pcf_id: 10433,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(DesignTemplate, { of: TeamPlan, words: "a workforce of agents, contractors and employees" }, {
    does: proposed({ record: Goal }, TEMPLATE_DRAFT),
    made_of: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    behaves: proposed({ none: "no record says how a workforce of each shape works in practice" }, TEMPLATE_DRAFT),
    limits: proposed([{ record: Constraints }, { record: MoneySummary }], TEMPLATE_DRAFT),
    why: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    shown_by: proposed({ computed: HrObjectiveRealizationComputation, from: E7_1_3_1 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TeamPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20122, name: "Implement workforce strategy models"
// APQC PCF 8.0, element 20122, definition: "Implementing models for effectively strategizing the work force of the organization. Carry out all aspects of performance required for the work force to function, including recruitment, selection, retention, and professional development."
// Ours, printed from the slots below, name: "Put in place the organization structure for the workforce the business chose"
// Ours, printed from the slots below, definition: "Put in place the organization structure for the workforce the business chose, so that everyone in the workforce the business chose knows whom they work with, who decides and where to turn. The groups are stated by the org unit record and the team record. Who answers to whom is stated by the org unit record. The roles in each group are stated by the org unit record and the team record. How the groups work together is stated by the team record. It is settled, and changed, only by the decision rights record. It starts when the team plan record is written. It reads the team plan and people records. It is held to the decision rights, delegation and internal terms records. The human capital agent performs it. It writes the org unit and team records."
export const e7_1_2_14: Element = {
  id: "7.1.2.14", level: 4, parent: E7_1_2,
  pcf_id: 20122,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.65), content: proposed("put in place", TEMPLATE_DRAFT) },
  object: proposed(objectOf(OrganizationStructure, { of: Team, words: "the workforce the business chose" }, {
    units: proposed([{ record: OrgUnit }, { record: Team }], TEMPLATE_DRAFT),
    lines: proposed({ record: OrgUnit }, TEMPLATE_DRAFT),
    roles: proposed([{ record: OrgUnit }, { record: Team }], TEMPLATE_DRAFT),
    together: proposed({ record: Team }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: OrgUnit, type: "stored", place: "inside" },
    { record: Team, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21432, name: "Manage job families"
// APQC PCF 8.0, element 21432, definition: "Overseeing a group of similar individual or teams with similar education, skills, training, or experience."
// Ours, printed from the slots below, name: "Manage the classification of jobs that need the same skills"
// Ours, printed from the slots below, definition: "Manage the classification of jobs that need the same skills, so that two people put the same jobs that need the same skills in the same group. The groups are stated by the role record. Which group is part of which is stated by the role record. What puts a thing in a group is stated by the role record and the skill record. Who relies on it is stated by the job requisition record and the compensation plan record. It is changed only by the decision rights record. It starts when the team plan record is written. It reads the role and team plan records. It is held to the decision rights, delegation and internal terms records. The human capital agent performs it. It writes the role record."
export const e7_1_2_15: Element = {
  id: "7.1.2.15", level: 4, parent: E7_1_2,
  pcf_id: 21432,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ClassificationTemplate, { of: Role, words: "jobs that need the same skills" }, {
    groups: proposed({ record: Role }, TEMPLATE_DRAFT),
    order: proposed({ record: Role }, TEMPLATE_DRAFT),
    test: proposed([{ record: Role }, { record: Skill }], TEMPLATE_DRAFT),
    used_by: proposed([{ record: JobRequisition }, { record: CompensationPlan }], TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Role, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Role, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10447, name: "Develop and maintain job descriptions"
// APQC PCF 8.0, element 10447, definition: "Creating descriptions for job requisitions. Define the normal components of a job description, such as the overall position description with general areas of responsibility listed, essential functions of the job described with a couple of examples of each, required knowledge, skills, abilities, required education and experience, a description of the physical demands, and a description of the work environment."
// Ours, printed from the slots below, name: "Describe each role in the business"
// Ours, printed from the slots below, definition: "Describe each role in the business, so that every part of the business has one holder who knows it is theirs. What its holder answers for is stated by the role record. What its holder may decide is stated by the role record and the decision rights record. What its holder must be able to do is stated by the role record and the skill record. Who holds it is stated by the people record. Who oversees it is stated by the people record. Who stands in is stated by the team plan record. It starts when the team plan record is written. It reads the role and team plan records. It is held to the internal terms record. The human capital agent performs it. It writes the role record."
export const e7_1_2_16: Element = {
  id: "7.1.2.16", level: 4, parent: E7_1_2,
  pcf_id: 10447,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("describe", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RoleTemplate, { of: Role, words: "the business" }, {
    does: proposed({ record: Role }, TEMPLATE_DRAFT),
    may: proposed([{ record: Role }, { record: DecisionRights }], TEMPLATE_DRAFT),
    needs: proposed([{ record: Role }, { record: Skill }], TEMPLATE_DRAFT),
    holder: proposed({ record: People }, TEMPLATE_DRAFT),
    reports_to: proposed({ record: People }, TEMPLATE_DRAFT),
    cover: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Role, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Role, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: InternalTerms, source: E7_1_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
