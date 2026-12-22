// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E13, E13_2, E13_2_3, E13_2_3_1, E13_2_3_3, E13_2_3_3_2, E13_2_3_3_3, E13_2_3_3_5, E13_2_3_4, E13_2_3_4_5, E13_2_3_5, E13_7_3 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VERB_CLASS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, ChangeTemplate, CommunicationTemplate, CompensationTemplate, DecisionTemplate, EventTemplate, GoalTemplate, MetricTemplate, PerformanceTemplate, PlanTemplate, ProjectTemplate, RelationshipTemplate, ReportTemplate, RequirementTemplate, ResourceTemplate, RoleTemplate, TrainingTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Meeting } from "../../../records/types/meeting.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { ProjectStakeholderRegister } from "../../../records/types/project-stakeholder-register.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { Requirement } from "../../../records/types/requirement.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { Skill } from "../../../records/types/skill.record.ts";
import { StrategicInitiative } from "../../../records/types/strategic-initiative.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { TrainingRecord } from "../../../records/types/training-record.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ProjectPerformanceComputation = owed("project-performance", "computation", "a computation with no module yet");
const PortfolioGovernanceDecision = owed("portfolio-governance", "decision", "a decision kind with no module yet", "portfolio governance");
const PortfolioStrategyDecision = owed("portfolio-strategy", "decision", "a decision kind with no module yet", "portfolio strategy");
const ProjectActivationDecision = owed("project-activation", "decision", "a decision kind with no module yet", "project activation");
const ProjectStatusReportDocument = owed("project-status-report", "document-kind", "a document kind with no module yet", "project status report");
const CompensationPlan = owed("compensation-plan", "record-type", "the function views name it; its schema is not built");
const ProjectPerformance = owed("project-performance", "record-type", "a derived record type with no module yet");
const WorkItem = owed("work-item", "record-type", "the function views name it; its schema is not built");
const ItRequirementsRequest = owed("it-requirements", "request", "a request kind with no module yet", "IT requirements");
const LessonLearnedRequest = owed("lesson-learned", "request", "a request kind with no module yet", "lesson learned");
const ProjectResourcesRequest = owed("project-resources", "request", "a request kind with no module yet", "project resources");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ProjectEndDateDue = owed("project-end-date-due", "trigger", "a schedule with no module yet", "a project's end date arrives");
const ProjectMilestoneDue = owed("project-milestone-due", "trigger", "a schedule with no module yet", "a project milestone falls due");
const ProjectStartRequested = owed("project-start-requested", "trigger", "a request with no module yet", "a request to start a project arrives");

// APQC PCF 8.0, element 16410, name: "Manage projects"
// APQC PCF 8.0, element 16410, definition: "Establishing the scope of the projects. Create plans for implementing the projects. Initiate projects. Review and report project performance to management. Close projects."
// Ours, printed from the slots below, name: "Manage the project for each piece of one-off work"
// Ours, printed from the slots below, definition: "Manage the project for each piece of one-off work, so that each piece of one-off work is finished once, on time, for what was agreed. What it makes is stated by the project record. What is in it and out of it is stated by the project record. When it starts and ends is stated by the project record. The money and hours it may use are stated by the project record and the budget record. Who works on it is stated by the project record and the team plan record. What could stop it is stated by the risk record. The result is accepted only by the decision rights record. It starts when a request to start a project arrives, a project milestone falls due or a project's end date arrives. It reads the project, requirement, goal, strategic initiative, budget, team plan, people, metric reading and work item records. It is held to the portfolio governance and decision rights records. The capabilities agent performs it. It writes the project and metric records. It records the project activation decision. It raises a project resources request, an IT requirements request and a lesson learned request. It computes project performance. It compiles project status report."
export const e13_2_3: Element = {
  id: "13.2.3", level: 3, parent: E13_2,
  pcf_id: 16410,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProjectTemplate, { of: Project, words: "each piece of one-off work" }, {
    result: proposed({ record: Project }, TEMPLATE_DRAFT),
    scope: proposed({ record: Project }, TEMPLATE_DRAFT),
    dates: proposed({ record: Project }, TEMPLATE_DRAFT),
    cost: proposed([{ record: Project }, { record: Budget }], TEMPLATE_DRAFT),
    people: proposed([{ record: Project }, { record: TeamPlan }], TEMPLATE_DRAFT),
    risks: proposed({ record: Risk }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Project, type: "stored", place: "inside" },
    { record: ProjectActivationDecision, type: "stored", place: "inside" },
    { record: ProjectStatusReportDocument, type: "compiled", place: "inside" },
    { record: ProjectPerformance, type: "computed", place: "inside", by: ProjectPerformanceComputation },
    { record: ProjectResourcesRequest, type: "stored", place: "inside" },
    { record: ItRequirementsRequest, type: "stored", place: "inside" },
    { record: LessonLearnedRequest, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: Budget, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: People, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: WorkItem, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PortfolioGovernanceDecision, source: E13 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "request", ref: ProjectStartRequested },
    { kind: "schedule", ref: ProjectMilestoneDue },
    { kind: "schedule", ref: ProjectEndDateDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_7_3,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 16411, name: "Establish project scope"
// APQC PCF 8.0, element 16411, definition: "Establishing the horizons of business projects. Identify the objectives of the program, along with the resource requirements. Assess the readiness for the project management approach. Identify methodologies for project management. Obtain funding. Develop performance measures and indicators."
// Ours, printed from the slots below, name: "Set up the project for newly proposed work"
// Ours, printed from the slots below, definition: "Set up the project for newly proposed work, so that newly proposed work is finished once, on time, for what was agreed. What it makes is stated by the project record and the requirement record. What is in it and out of it is stated by the project record. When it starts and ends is stated by the project record. The money and hours it may use are stated by the project record and the budget record. Who works on it is stated by the team plan record and the people record. What could stop it is stated by the risk record. The result is accepted only by the decision rights record. It starts when a request to start a project arrives, a project milestone falls due or a project's end date arrives. It reads the project, requirement, goal, strategic initiative, budget, team plan, people and work item records. It is held to the portfolio governance and decision rights records. The capabilities agent performs it. It writes the project and metric records. It records the project activation decision."
export const e13_2_3_1: Element = {
  id: "13.2.3.1", level: 4, parent: E13_2_3,
  pcf_id: 16411,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("set up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProjectTemplate, { of: Project, words: "newly proposed work" }, {
    result: proposed([{ record: Project }, { record: Requirement }], TEMPLATE_DRAFT),
    scope: proposed({ record: Project }, TEMPLATE_DRAFT),
    dates: proposed({ record: Project }, TEMPLATE_DRAFT),
    cost: proposed([{ record: Project }, { record: Budget }], TEMPLATE_DRAFT),
    people: proposed([{ record: TeamPlan }, { record: People }], TEMPLATE_DRAFT),
    risks: proposed({ record: Risk }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Project, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: ProjectActivationDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: Budget, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: People, place: "inside" },
    { record: WorkItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PortfolioGovernanceDecision, source: E13_2_3 },
    { ref: DecisionRights, source: E13_2_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11117, name: "Identify project requirements and objectives"
// APQC PCF 8.0, element 11117, definition: "Recognizing and defining what the project is ultimately supposed to do. Specify the capabilities, features, or attributes of the project's deliverables, as well as any kind of formal documentation."
// Ours, printed from the slots below, name: "Write each requirement of what a project delivers"
// Ours, printed from the slots below, definition: "Write each requirement of what a project delivers, so that whoever makes what a project delivers, and whoever checks it, mean the same thing by done. What must hold is stated by the requirement record and the project record. Where it comes from is stated by the goal record and the strategic initiative record. What must meet it is stated by the project record. By when it must hold is stated by the project record. That it holds is shown by the requirement record. It is changed or dropped only by the decision rights record. Its other object is each goal for a project, so that everyone working on a project can tell what is meant to become true, and whether it has. What is true once it is met is stated by the project record. The figure that shows it is stated by the project record. The date it is meant for is stated by the project record. Who answers for it is stated by the project record. The larger goal it serves is stated by the goal record and the strategic initiative record. It is set, and changed, only by the decision rights record. It starts when a request to start a project arrives, a project milestone falls due or a project's end date arrives. It reads the project, requirement, goal, strategic initiative and work item records. It is held to the portfolio governance and decision rights records. The capabilities agent performs it. It writes the project record."
export const e13_2_3_1_1: Element = {
  id: "13.2.3.1.1", level: 5, parent: E13_2_3_1,
  pcf_id: 11117,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: Requirement, words: "what a project delivers" }, {
    must_hold: proposed([{ record: Requirement }, { record: Project }], TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Goal }, { record: StrategicInitiative }], TEMPLATE_DRAFT),
    met_by: proposed({ record: Project }, TEMPLATE_DRAFT),
    due: proposed({ record: Project }, TEMPLATE_DRAFT),
    check: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(GoalTemplate, { of: Project, words: "a project" }, {
      true_when: proposed({ record: Project }, TEMPLATE_DRAFT),
      measure: proposed({ record: Project }, TEMPLATE_DRAFT),
      due: proposed({ record: Project }, TEMPLATE_DRAFT),
      owner: proposed({ record: Project }, TEMPLATE_DRAFT),
      serves: proposed([{ record: Goal }, { record: StrategicInitiative }], TEMPLATE_DRAFT),
      settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: Project, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: WorkItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16412, name: "Identify project resource requirements"
// APQC PCF 8.0, element 16412, definition: "Identifying the prerequisites of business projects. Identify the people with appropriate and applicable skills and competencies. Locate resources such as capital, facilities, equipment, material, and information required to accomplish the objectives of a specific project."
// Ours, printed from the slots below, name: "List the resources for a proposed project"
// Ours, printed from the slots below, definition: "List the resources for a proposed project, so that the work of a proposed project is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by the project record. What is there is stated by the team plan record, the people record and the budget record. When it is needed is stated by the project record. Where it comes from is stated by the team plan record and the budget record. What it costs is stated by the project record. What happens when there is not enough is stated by nothing, because no record says what gives way when a project is short of people or money. It starts when a request to start a project arrives, a project milestone falls due or a project's end date arrives. It reads the project, team plan, people and budget records. It is held to the portfolio governance and decision rights records. The capabilities agent performs it. It writes the project record."
export const e13_2_3_1_2: Element = {
  id: "13.2.3.1.2", level: 5, parent: E13_2_3_1,
  pcf_id: 16412,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.35), content: proposed("list", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ResourceTemplate, { of: Project, words: "a proposed project" }, {
    what: proposed({ record: Project }, TEMPLATE_DRAFT),
    have: proposed([{ record: TeamPlan }, { record: People }, { record: Budget }], TEMPLATE_DRAFT),
    when: proposed({ record: Project }, TEMPLATE_DRAFT),
    from: proposed([{ record: TeamPlan }, { record: Budget }], TEMPLATE_DRAFT),
    cost: proposed({ record: Project }, TEMPLATE_DRAFT),
    short: proposed({ none: "no record says what gives way when a project is short of people or money" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Project, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: People, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to accomplish the objectives of a specific project", DEFINITION_CUE, 0.94, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11118, name: "Assess culture and readiness for project management approach"
// APQC PCF 8.0, element 11118, definition: "Evaluating the culture and readiness of the organizational environment is order to implement the project management approach."
// Ours, printed from the slots below, name: "Make the assessment of the team's readiness to work in projects"
// Ours, printed from the slots below, definition: "Make the assessment of the team's readiness to work in projects, so that whether the team's readiness to work in projects is good enough is known from evidence, and something is done about it. What is looked at is stated by the people record and the team plan record. It is held against nothing, because no record says how ready a team must be before it starts a project. The evidence is stated by the people record and the team plan record. What was found is stated by the project record. Who judges is stated by the project record. What is done about it is stated by the project record. It starts when a request to start a project arrives, a project milestone falls due or a project's end date arrives. It reads the project, team plan and people records. It is held to the portfolio governance and decision rights records. The capabilities agent performs it. It writes the project record."
export const e13_2_3_1_3: Element = {
  id: "13.2.3.1.3", level: 5, parent: E13_2_3_1,
  pcf_id: 11118,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: People, words: "the team's readiness to work in projects" }, {
    of: proposed([{ record: People }, { record: TeamPlan }], TEMPLATE_DRAFT),
    against: proposed({ none: "no record says how ready a team must be before it starts a project" }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: People }, { record: TeamPlan }], TEMPLATE_DRAFT),
    found: proposed({ record: Project }, TEMPLATE_DRAFT),
    by: proposed({ record: Project }, TEMPLATE_DRAFT),
    next: proposed({ record: Project }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Project, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11120, name: "Create business case"
// APQC PCF 8.0, element 11120, definition: "Creating a document that includes the current situation, proposed solution, financial analysis, conclusion, etc. Convince the decision maker and investors to approve the project. Obtain funding."
// Ours, printed from the slots below, name: "Prepare the decision about whether a project is worth its cost"
// Ours, printed from the slots below, definition: "Prepare the decision about whether a project is worth its cost, so that the choice about whether a project is worth its cost is made once, by the one who may make it, for reasons that can be read later. The question is stated by the project record. What could be chosen is stated by nothing, because no record holds the other ways to reach the same result. The options are judged by the goal record and the strategic initiative record. What is known about each option is stated by the project record and the budget record. Who may decide is stated by the decision rights record. What follows from it is stated by the project activation decision. It starts when a request to start a project arrives, a project milestone falls due or a project's end date arrives. It reads the project, goal, strategic initiative and budget records. It is held to the portfolio governance and decision rights records. The capabilities agent performs it. It writes the project record."
export const e13_2_3_1_4: Element = {
  id: "13.2.3.1.4", level: 5, parent: E13_2_3_1,
  pcf_id: 11120,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("prepare", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Project, words: "whether a project is worth its cost" }, {
    question: proposed({ record: Project }, TEMPLATE_DRAFT),
    options: proposed({ none: "no record holds the other ways to reach the same result" }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Goal }, { record: StrategicInitiative }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Project }, { record: Budget }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ decision: ProjectActivationDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Project, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11121, name: "Develop project measures and indicators"
// APQC PCF 8.0, element 11121, definition: "Developing procedures and indicators to assess performance of business projects. Design and develop metrics and indicators--such as cost, schedule, resources, risk, and quality--that exhibit the performance of the business projects."
// Ours, printed from the slots below, name: "Define each metric of a project"
// Ours, printed from the slots below, definition: "Define each metric of a project, so that how a project is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the metric record. It is worked out by the metric record. The latest reading is the metric reading record. Later readings are compared with nothing, because no record says which reading the later ones are compared with. The target, and the bands around it, are stated by the metric record and the project record. Who answers for it is stated by the metric record. It starts when the project record is written. It reads the project and goal records. It is held to the portfolio governance and decision rights records. The capabilities agent performs it. It writes the metric record."
export const e13_2_3_1_5: Element = {
  id: "13.2.3.1.5", level: 5, parent: E13_2_3_1,
  pcf_id: 11121,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("define", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: Project, words: "a project" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed({ record: Metric }, TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    baseline: proposed({ none: "no record says which reading the later ones are compared with" }, TEMPLATE_DRAFT),
    target: proposed([{ record: Metric }, { record: Project }], TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Metric, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to assess performance of business projects", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21454, name: "Prioritize and select projects for the portfolio"
// APQC PCF 8.0, element 21454, definition: "Stack ranking of projects in the portfolio based upon preestablished criteria."
// Ours, printed from the slots below, name: "Make the decision about which projects go ahead first"
// Ours, printed from the slots below, definition: "Make the decision about which projects go ahead first, so that the choice about which projects go ahead first is made once, by the one who may make it, for reasons that can be read later. The question is stated by the project activation decision. What could be chosen is stated by the project record. The options are judged by the portfolio strategy decision and the portfolio governance decision. What is known about each option is stated by the project record and the budget record. Who may decide is stated by the decision rights record. What follows from it is stated by the project activation decision and the project record. It starts when the project record is written. It reads the project, goal, strategic initiative and budget records. It is held to the portfolio governance and decision rights records. The founder performs it. It records the project activation decision."
export const e13_2_3_1_6: Element = {
  id: "13.2.3.1.6", level: 5, parent: E13_2_3_1,
  pcf_id: 21454,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: ProjectActivationDecision, words: "which projects go ahead first" }, {
    question: proposed({ decision: ProjectActivationDecision }, TEMPLATE_DRAFT),
    options: proposed({ record: Project }, TEMPLATE_DRAFT),
    criteria: proposed([{ decision: PortfolioStrategyDecision }, { decision: PortfolioGovernanceDecision }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Project }, { record: Budget }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ decision: ProjectActivationDecision }, { record: Project }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProjectActivationDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PortfolioGovernanceDecision, source: E13_2_3_1 },
    { ref: DecisionRights, source: E13_2_3_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11119, name: "Identify appropriate project management methodologies"
// APQC PCF 8.0, element 11119, definition: "Identifying and implementing the techniques and procedures for managing business projects. Identify the most appropriate models, which are to be employed by the project managers for the purpose of designing, planning, implementing, and achieving project objectives. Examine and assess various project management methodologies such as adaptive project framework, agile development, crystal methods, and feature-driven development."
// Ours, printed from the slots below, name: "Make the decision about which way of working suits a project"
// Ours, printed from the slots below, definition: "Make the decision about which way of working suits a project, so that the choice about which way of working suits a project is made once, by the one who may make it, for reasons that can be read later. The question is stated by the project record. What could be chosen is stated by nothing, because no record lists the ways of working a project can choose from. The options are judged by the requirement record. What is known about each option is stated by the project record and the requirement record. Who may decide is stated by the decision rights record. What follows from it is stated by nothing, because the design names no record that keeps this choice. It starts when the project record is written. It reads the project and requirement records. It is held to the decision rights record. The founder performs it."
export const e13_2_3_2: Element = {
  id: "13.2.3.2", level: 4, parent: E13_2_3,
  pcf_id: 11119,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Project, words: "which way of working suits a project" }, {
    question: proposed({ record: Project }, TEMPLATE_DRAFT),
    options: proposed({ none: "no record lists the ways of working a project can choose from" }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Project }, { record: Requirement }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ none: "the design names no record that keeps this choice" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: hole("the activity adds a decision on the method, and the design lists no such decision among the outputs of Manage projects"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E13_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16413, name: "Develop project plans"
// APQC PCF 8.0, element 16413, definition: "Defining the resources and their roles. Identify IT requirements. Create plans for effective training and communication. Design reward approaches. Plan the launch of project. Deploy the project."
// Ours, printed from the slots below, name: "Write the plan for an approved project"
// Ours, printed from the slots below, definition: "Write the plan for an approved project, so that those who work on an approved project reach one result by a date, and each knows their part. The result it is meant to reach is stated by the project record. The work that gets there is stated by the project record. Who does each part is stated by the team plan record and the project record. By when each part is done is stated by the project record. The money and hours it may use are stated by the project record and the budget record. What it takes for granted is stated by nothing, because no record says what a project plan takes for granted. Whether it is on course is seen from project performance, which activity 13.2.3.5 computes. It is approved only by the decision rights record. It starts when a request to start a project arrives, a project milestone falls due or a project's end date arrives. It reads the project, requirement, budget, team plan and people records. It is held to the portfolio governance record. The capabilities agent performs it. It writes the project record. It raises a project resources request and an IT requirements request."
export const e13_2_3_3: Element = {
  id: "13.2.3.3", level: 4, parent: E13_2_3,
  pcf_id: 16413,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.54), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: Project, words: "an approved project" }, {
    result: proposed({ record: Project }, TEMPLATE_DRAFT),
    work: proposed({ record: Project }, TEMPLATE_DRAFT),
    who: proposed([{ record: TeamPlan }, { record: Project }], TEMPLATE_DRAFT),
    dates: proposed({ record: Project }, TEMPLATE_DRAFT),
    cost: proposed([{ record: Project }, { record: Budget }], TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what a project plan takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ computed: ProjectPerformanceComputation, from: E13_2_3_5 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Project, type: "stored", place: "inside" },
    { record: ProjectResourcesRequest, type: "stored", place: "inside" },
    { record: ItRequirementsRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: Budget, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PortfolioGovernanceDecision, source: E13_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11123, name: "Define roles and resources"
// APQC PCF 8.0, element 11123, definition: "Outlining the resources and their roles in the business projects."
// Ours, printed from the slots below, name: "Define each role in an approved project"
// Ours, printed from the slots below, definition: "Define each role in an approved project, so that every part of an approved project has one holder who knows it is theirs. What its holder answers for is stated by the project record and the team plan record. What its holder may decide is stated by the team plan record and the delegation record. What its holder must be able to do is stated by the skill record and the team plan record. Who holds it is stated by the team plan record and the people record. Who oversees it is stated by the project record and the people record. Who stands in is stated by nothing, because no record names who stands in for a person on a project. It starts when a request to start a project arrives, a project milestone falls due or a project's end date arrives. It reads the project, team plan and people records. It is held to the portfolio governance record. The capabilities agent performs it. It writes the project record."
export const e13_2_3_3_1: Element = {
  id: "13.2.3.3.1", level: 5, parent: E13_2_3_3,
  pcf_id: 11123,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RoleTemplate, { of: Project, words: "an approved project" }, {
    does: proposed([{ record: Project }, { record: TeamPlan }], TEMPLATE_DRAFT),
    may: proposed([{ record: TeamPlan }, { record: Delegation }], TEMPLATE_DRAFT),
    needs: proposed([{ record: Skill }, { record: TeamPlan }], TEMPLATE_DRAFT),
    holder: proposed([{ record: TeamPlan }, { record: People }], TEMPLATE_DRAFT),
    reports_to: proposed([{ record: Project }, { record: People }], TEMPLATE_DRAFT),
    cover: proposed({ none: "no record names who stands in for a person on a project" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Project, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20142, name: "Acquire/secure project resources"
// APQC PCF 8.0, element 20142, definition: "Procuring the necessary resources outlined in Define roles and resources [11123]"
// Ours, printed from the slots below, name: "Obtain the resources for an approved project"
// Ours, printed from the slots below, definition: "Obtain the resources for an approved project, so that the work of an approved project is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by a project resources request that task 13.2.3.3.2 raises and the project record. What is there is stated by the team plan record and the people record. When it is needed is stated by the project record. Where it comes from is stated by a project resources request that task 13.2.3.3.2 raises. What it costs is stated by the budget record. What happens when there is not enough is stated by nothing, because no record says what gives way when a project is short of people or money. It starts when the project record is written. It reads the project, budget and team plan records. It is held to the portfolio governance record. The capabilities agent performs it. It raises a project resources request."
export const e13_2_3_3_2: Element = {
  id: "13.2.3.3.2", level: 5, parent: E13_2_3_3,
  pcf_id: 20142,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.58), content: proposed("obtain", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ResourceTemplate, { of: ProjectResourcesRequest, words: "an approved project" }, {
    what: proposed([{ request: ProjectResourcesRequest, raised_by: E13_2_3_3_2 }, { record: Project }], TEMPLATE_DRAFT),
    have: proposed([{ record: TeamPlan }, { record: People }], TEMPLATE_DRAFT),
    when: proposed({ record: Project }, TEMPLATE_DRAFT),
    from: proposed({ request: ProjectResourcesRequest, raised_by: E13_2_3_3_2 }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    short: proposed({ none: "no record says what gives way when a project is short of people or money" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProjectResourcesRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Budget, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PortfolioGovernanceDecision, source: E13_2_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11124, name: "Identify specific IT requirements"
// APQC PCF 8.0, element 11124, definition: "Determining the IT requirements for specific business projects. Identify the requirements of computers and telecommunications equipment to store, retrieve, transmit, and manipulate data related to the project. Consider factors such as functional requirements, design requirements, project phases, and project schedule."
// Ours, printed from the slots below, name: "Write each requirement of the IT a project needs"
// Ours, printed from the slots below, definition: "Write each requirement of the IT a project needs, so that whoever makes the IT a project needs, and whoever checks it, mean the same thing by done. What must hold is stated by an IT requirements request that task 13.2.3.3.3 raises. Where it comes from is stated by the project record and the requirement record. What must meet it is stated by an IT requirements request that task 13.2.3.3.3 raises. By when it must hold is stated by the project record. That it holds is shown by the requirement record. It is changed or dropped only by the decision rights record. It starts when the project record is written. It reads the project and requirement records. It is held to the portfolio governance record. The capabilities agent performs it. It raises an IT requirements request."
export const e13_2_3_3_3: Element = {
  id: "13.2.3.3.3", level: 5, parent: E13_2_3_3,
  pcf_id: 11124,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: ItRequirementsRequest, words: "the IT a project needs" }, {
    must_hold: proposed({ request: ItRequirementsRequest, raised_by: E13_2_3_3_3 }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Project }, { record: Requirement }], TEMPLATE_DRAFT),
    met_by: proposed({ request: ItRequirementsRequest, raised_by: E13_2_3_3_3 }, TEMPLATE_DRAFT),
    due: proposed({ record: Project }, TEMPLATE_DRAFT),
    check: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItRequirementsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11125, name: "Create training and communication plans"
// APQC PCF 8.0, element 11125, definition: "Designing a plan for equipping the project team with the necessary skills and abilities to fulfill their roles and responsibilities in the project effectively and efficiently. Offer formal training, mentoring, or coaching. Initiate informal conversations. Communicate messages during the project."
// Ours, printed from the slots below, name: "Plan the training in the work of a project"
// Ours, printed from the slots below, definition: "Plan the training in the work of a project, so that people can do what the work of a project asks of them, and not only recall it. What people cannot do yet is stated by the skill record. Who is trained is stated by the people record and the project record. What they learn is stated by the project record. When it happens, and who gives it, is stated by the project record. That they can do it now is shown by the training record. Its other object is the communication about a project and what it will change, so that the people a project and what it will change matters to know what they need to know, in time to use it. Whom it is for is stated by the project stakeholder register record. What it says is stated by the project record. In whose name it is sent is stated by the project record. Where and when it reaches them is stated by the project stakeholder register record. What it changed is seen from the project stakeholder register record. It goes out only once approved by the decision rights record. It starts when a request to start a project arrives, a project milestone falls due or a project's end date arrives. It reads the project and people records. It is held to the portfolio governance record. The capabilities agent performs it. It writes the project record."
export const e13_2_3_3_4: Element = {
  id: "13.2.3.3.4", level: 5, parent: E13_2_3_3,
  pcf_id: 11125,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("plan", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TrainingTemplate, { of: Project, words: "the work of a project" }, {
    gap: proposed({ record: Skill }, TEMPLATE_DRAFT),
    who: proposed([{ record: People }, { record: Project }], TEMPLATE_DRAFT),
    content: proposed({ record: Project }, TEMPLATE_DRAFT),
    when: proposed({ record: Project }, TEMPLATE_DRAFT),
    worked: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(CommunicationTemplate, { of: Project, words: "a project and what it will change" }, {
      audience: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
      message: proposed({ record: Project }, TEMPLATE_DRAFT),
      sender: proposed({ record: Project }, TEMPLATE_DRAFT),
      channel: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
      effect: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
      approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: Project, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11127, name: "Design recognition and reward approaches"
// APQC PCF 8.0, element 11127, definition: "Creating a plan for recognizing and rewarding extraordinary performances within the business projects. Use incentives, bonuses, and certificates for recognition and rewarding purposes."
// Ours, printed from the slots below, name: "Design the compensation for outstanding work on a project"
// Ours, printed from the slots below, definition: "Design the compensation for outstanding work on a project, so that people are paid fairly and on time for outstanding work on a project, in a way the business can afford. Who receives it is stated by the people record. What is given, and how much, is stated by a project resources request that task 13.2.3.3.5 raises. What earns it is stated by the project record. The rule that sets it is stated by the compensation plan record. When it is given is stated by nothing, because no record says when a reward for project work is given. It is approved only by the decision rights record. It starts when the project record is written. It reads the project and people records. It is held to the portfolio governance record. The capabilities agent performs it. It raises a project resources request."
export const e13_2_3_3_5: Element = {
  id: "13.2.3.3.5", level: 5, parent: E13_2_3_3,
  pcf_id: 11127,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("design", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CompensationTemplate, { of: ProjectResourcesRequest, words: "outstanding work on a project" }, {
    who: proposed({ record: People }, TEMPLATE_DRAFT),
    what: proposed({ request: ProjectResourcesRequest, raised_by: E13_2_3_3_5 }, TEMPLATE_DRAFT),
    for: proposed({ record: Project }, TEMPLATE_DRAFT),
    rule: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    when: proposed({ none: "no record says when a reward for project work is given" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProjectResourcesRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11128, name: "Design and plan launch of project"
// APQC PCF 8.0, element 11128, definition: "Creating a plan specifying when to initiate the project and introducing it to the target audience. Clearly define the project team, objectives, timelines, and milestone."
// Ours, printed from the slots below, name: "Write the plan for the launch of a project"
// Ours, printed from the slots below, definition: "Write the plan for the launch of a project, so that those who work on the launch of a project reach one result by a date, and each knows their part. The result it is meant to reach is stated by the project record. The work that gets there is stated by the project record. Who does each part is stated by the project record and the people record. By when each part is done is stated by the project record. The money and hours it may use are stated by the project record. What it takes for granted is stated by nothing, because no record says what the launch of a project takes for granted. Whether it is on course is seen from the project record. It is approved only by the decision rights record. It starts when a request to start a project arrives, a project milestone falls due or a project's end date arrives. It reads the project and people records. It is held to the portfolio governance record. The capabilities agent performs it. It writes the project record."
export const e13_2_3_3_6: Element = {
  id: "13.2.3.3.6", level: 5, parent: E13_2_3_3,
  pcf_id: 11128,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: Project, words: "the launch of a project" }, {
    result: proposed({ record: Project }, TEMPLATE_DRAFT),
    work: proposed({ record: Project }, TEMPLATE_DRAFT),
    who: proposed([{ record: Project }, { record: People }], TEMPLATE_DRAFT),
    dates: proposed({ record: Project }, TEMPLATE_DRAFT),
    cost: proposed({ record: Project }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what the launch of a project takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: Project }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Project, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11129, name: "Deploy the project"
// APQC PCF 8.0, element 11129, definition: "Putting the project into position by effectively bringing it into action."
// Ours, printed from the slots below, name: "Start the project for work that is planned and staffed"
// Ours, printed from the slots below, definition: "Start the project for work that is planned and staffed, so that work that is planned and staffed is finished once, on time, for what was agreed. What it makes is stated by the project record. What is in it and out of it is stated by the project record. When it starts and ends is stated by the project record. The money and hours it may use are stated by the project record. Who works on it is stated by the project record. What could stop it is stated by the risk record. The result is accepted only by the decision rights record. It starts when a request to start a project arrives, a project milestone falls due or a project's end date arrives. It reads the project record. It is held to the portfolio governance record. The capabilities agent performs it. It writes the project record."
export const e13_2_3_3_7: Element = {
  id: "13.2.3.3.7", level: 5, parent: E13_2_3_3,
  pcf_id: 11129,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("start", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProjectTemplate, { of: Project, words: "work that is planned and staffed" }, {
    result: proposed({ record: Project }, TEMPLATE_DRAFT),
    scope: proposed({ record: Project }, TEMPLATE_DRAFT),
    dates: proposed({ record: Project }, TEMPLATE_DRAFT),
    cost: proposed({ record: Project }, TEMPLATE_DRAFT),
    people: proposed({ record: Project }, TEMPLATE_DRAFT),
    risks: proposed({ record: Risk }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Project, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Project, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16414, name: "Execute projects"
// APQC PCF 8.0, element 16414, definition: "Implementing the business projects of the organization. Evaluate the impact of project management. Record and report the status of the project. Manage the project scope. Promote and sustain activities and involvement. Realign and revamp the project management strategy and approach."
// Ours, printed from the slots below, name: "Carry out the project for work that has started"
// Ours, printed from the slots below, definition: "Carry out the project for work that has started, so that work that has started is finished once, on time, for what was agreed. What it makes is stated by the project record. What is in it and out of it is stated by the project record and the requirement record. When it starts and ends is stated by the project record. The money and hours it may use are stated by the project record. Who works on it is stated by the project record and the people record. What could stop it is stated by the risk record. The result is accepted only by the decision rights record. It starts when a request to start a project arrives, a project milestone falls due or a project's end date arrives. It reads the project, requirement, people, metric reading and work item records. It is held to the portfolio governance and decision rights records. The capabilities agent performs it. It writes the project record. It raises a lesson learned request. It compiles project status report."
export const e13_2_3_4: Element = {
  id: "13.2.3.4", level: 4, parent: E13_2_3,
  pcf_id: 16414,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProjectTemplate, { of: Project, words: "work that has started" }, {
    result: proposed({ record: Project }, TEMPLATE_DRAFT),
    scope: proposed([{ record: Project }, { record: Requirement }], TEMPLATE_DRAFT),
    dates: proposed({ record: Project }, TEMPLATE_DRAFT),
    cost: proposed({ record: Project }, TEMPLATE_DRAFT),
    people: proposed([{ record: Project }, { record: People }], TEMPLATE_DRAFT),
    risks: proposed({ record: Risk }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Project, type: "stored", place: "inside" },
    { record: ProjectStatusReportDocument, type: "compiled", place: "inside" },
    { record: LessonLearnedRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: People, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: WorkItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11131, name: "Evaluate impact of project management (strategy and projects) on measures and outcomes"
// APQC PCF 8.0, element 11131, definition: "Assessing the impact of business project management on the measures and outcomes of the projects. Gauge non-financial measures, frequency of measurement, action plan, etc."
// Ours, printed from the slots below, name: "Make the assessment of the gain from running work as projects"
// Ours, printed from the slots below, definition: "Make the assessment of the gain from running work as projects, so that whether the gain from running work as projects is good enough is known from evidence, and something is done about it. What is looked at is stated by the project record. It is held against the project record and the metric record. The evidence is stated by the metric reading record. What was found is stated by the project record. Who judges is stated by the project record. What is done about it is stated by the project record. It starts when a request to start a project arrives, a project milestone falls due or a project's end date arrives. It reads the project and metric reading records. It is held to the portfolio governance and decision rights records. The capabilities agent performs it. It writes the project record."
export const e13_2_3_4_1: Element = {
  id: "13.2.3.4.1", level: 5, parent: E13_2_3_4,
  pcf_id: 11131,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Project, words: "the gain from running work as projects" }, {
    of: proposed({ record: Project }, TEMPLATE_DRAFT),
    against: proposed([{ record: Project }, { record: Metric }], TEMPLATE_DRAFT),
    evidence: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    found: proposed({ record: Project }, TEMPLATE_DRAFT),
    by: proposed({ record: Project }, TEMPLATE_DRAFT),
    next: proposed({ record: Project }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Project, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16415, name: "Report the status of project"
// APQC PCF 8.0, element 16415, definition: "Recording and documenting the current status and position of the project. Record and report items such as completed tasks, incomplete tasks, planned tasks, and problems faced."
// Ours, printed from the slots below, name: "Write the report on a running project"
// Ours, printed from the slots below, definition: "Write the report on a running project, so that its readers know how a running project stands, and can trust the figures without asking again. Who reads it is stated by the project stakeholder register record. What they decide with it is stated by the project record. The period it covers is stated by the project status report record. What it says is stated by the project status report record. Its figures come from the project record and the work item record. When it is due is stated by the project stakeholder register record. Who stands behind it is stated by the project record. It starts when the project record is written. It reads the project and work item records. It is held to the portfolio governance and decision rights records. The capabilities agent performs it. It compiles project status report."
export const e13_2_3_4_2: Element = {
  id: "13.2.3.4.2", level: 5, parent: E13_2_3_4,
  pcf_id: 16415,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.54), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: ProjectStatusReportDocument, words: "a running project" }, {
    readers: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
    decides: proposed({ record: Project }, TEMPLATE_DRAFT),
    period: proposed({ record: ProjectStatusReportDocument }, TEMPLATE_DRAFT),
    content: proposed({ record: ProjectStatusReportDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: Project }, { record: WorkItem }], TEMPLATE_DRAFT),
    due: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: Project }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProjectStatusReportDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: WorkItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16416, name: "Manage project scope"
// APQC PCF 8.0, element 16416, definition: "Determining and documenting a list of specific project goals, deliverables, tasks, costs, and deadlines. Use the scope statement to explain the boundaries of the project. Assign responsibilities for team members. Set up procedures for verifying and approving the completed tasks."
// Ours, printed from the slots below, name: "Control each change to what a project is to deliver"
// Ours, printed from the slots below, definition: "Control each change to what a project is to deliver, so that what a project is to deliver is altered on purpose, and what depended on the old way still works. What is altered is stated by the project record. Why it is made is stated by the requirement record. Whom and what it touches is stated by the project stakeholder register record and the requirement record. What could go wrong is stated by nothing, because no record says what could go wrong when a project is altered part way. How it is undone is stated by nothing, because no record keeps how such a change to a project is undone. It is approved only by the decision rights record. That it took hold is shown by the project record. It starts when a request to start a project arrives, a project milestone falls due or a project's end date arrives. It reads the project and requirement records. It is held to the portfolio governance and decision rights records. The capabilities agent performs it. It writes the project record."
export const e13_2_3_4_3: Element = {
  id: "13.2.3.4.3", level: 5, parent: E13_2_3_4,
  pcf_id: 16416,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("control", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: Project, words: "what a project is to deliver" }, {
    from_to: proposed({ record: Project }, TEMPLATE_DRAFT),
    reason: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    touches: proposed([{ record: ProjectStakeholderRegister }, { record: Requirement }], TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when a project is altered part way" }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record keeps how such a change to a project is undone" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: Project }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Project, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to explain the boundaries of the project", DEFINITION_CUE, 0.87, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11132, name: "Promote and sustain activity and involvement"
// APQC PCF 8.0, element 11132, definition: "Encouraging and sustaining the activities and involvement while executing projects. Promote the execution activities of the projects. Encourage employee involvement in project implementation."
// Ours, printed from the slots below, name: "Keep up the relationship with the people working on a project"
// Ours, printed from the slots below, definition: "Keep up the relationship with the people working on a project, so that the people working on a project and the business both keep getting what they stay for. The other side is stated by the people record and the project stakeholder register record. What the business gets from it is stated by the project record. What the business owes them is stated by the project stakeholder register record. Who speaks to them, and how often, is stated by the project stakeholder register record. What has passed between them is stated by nothing, because no record keeps what has passed between a project and its people. How it stands now is seen from the project stakeholder register record. It starts when a request to start a project arrives, a project milestone falls due or a project's end date arrives. It reads the project and people records. It is held to the portfolio governance and decision rights records. The capabilities agent performs it. It writes the project record."
export const e13_2_3_4_4: Element = {
  id: "13.2.3.4.4", level: 5, parent: E13_2_3_4,
  pcf_id: 11132,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RelationshipTemplate, { of: ProjectStakeholderRegister, words: "the people working on a project" }, {
    party: proposed([{ record: People }, { record: ProjectStakeholderRegister }], TEMPLATE_DRAFT),
    gives: proposed({ record: Project }, TEMPLATE_DRAFT),
    owed: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
    contact: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
    history: proposed({ none: "no record keeps what has passed between a project and its people" }, TEMPLATE_DRAFT),
    health: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Project, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21455, name: "Conduct Project Reviews with Program Managers and other stakeholders"
// APQC PCF 8.0, element 21455, definition: "Hold post project reviews, lessons learned, or After Action Reviews (AARs) at the end of each project to understand what could be improved during future projects."
// Ours, printed from the slots below, name: "Hold each event for looking back on a project"
// Ours, printed from the slots below, definition: "Hold each event for looking back on a project, so that the people looking back on a project needs settle in one sitting what they could not settle apart. What it is for is stated by the project record and the meeting record. Who must be there is stated by the project stakeholder register record and the meeting record. When and where is stated by the meeting record. What is gone through is stated by the meeting record and the project status report record. What came out of it is stated by a lesson learned request that task 13.2.3.4.5 raises and the meeting record. It starts when the project record is written or the project status report record is written. It reads the project, metric reading and project status report records. It is held to the portfolio governance and decision rights records. The capabilities agent performs it. It raises a lesson learned request."
export const e13_2_3_4_5: Element = {
  id: "13.2.3.4.5", level: 5, parent: E13_2_3_4,
  pcf_id: 21455,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("hold", TEMPLATE_DRAFT) },
  object: proposed(objectOf(EventTemplate, { of: Project, words: "looking back on a project" }, {
    purpose: proposed([{ record: Project }, { record: Meeting }], TEMPLATE_DRAFT),
    people: proposed([{ record: ProjectStakeholderRegister }, { record: Meeting }], TEMPLATE_DRAFT),
    when: proposed({ record: Meeting }, TEMPLATE_DRAFT),
    agenda: proposed([{ record: Meeting }, { record: ProjectStatusReportDocument }], TEMPLATE_DRAFT),
    outcome: proposed([{ request: LessonLearnedRequest, raised_by: E13_2_3_4_5 }, { record: Meeting }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LessonLearnedRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: ProjectStatusReportDocument, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11133, name: "Realign and refresh project management strategy and approaches"
// APQC PCF 8.0, element 11133, definition: "Reorganizing and stimulating the approach and strategy for managing business projects. Make improvements based on the project scope and on findings from Evaluate the impact of project management (strategy and projects) on measures and outcomes [11131]."
// Ours, printed from the slots below, name: "Make each change to the way a project is run"
// Ours, printed from the slots below, definition: "Make each change to the way a project is run, so that the way a project is run is altered on purpose, and what depended on the old way still works. What is altered is stated by the project record. Why it is made is stated by the metric reading record and the project record. Whom and what it touches is stated by the project record and the project stakeholder register record. What could go wrong is stated by nothing, because no record says what could go wrong when a project is altered part way. How it is undone is stated by nothing, because no record keeps how such a change to a project is undone. It is approved only by the decision rights record. That it took hold is shown by the metric reading record. It starts when a request to start a project arrives, a project milestone falls due or a project's end date arrives. It reads the project and metric reading records. It is held to the portfolio governance and decision rights records. The capabilities agent performs it. It writes the project record."
export const e13_2_3_4_6: Element = {
  id: "13.2.3.4.6", level: 5, parent: E13_2_3_4,
  pcf_id: 11133,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: Project, words: "the way a project is run" }, {
    from_to: proposed({ record: Project }, TEMPLATE_DRAFT),
    reason: proposed([{ record: MetricReading }, { record: Project }], TEMPLATE_DRAFT),
    touches: proposed([{ record: Project }, { record: ProjectStakeholderRegister }], TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when a project is altered part way" }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record keeps how such a change to a project is undone" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Project, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21456, name: "Adjust project plan as needed"
// APQC PCF 8.0, element 21456, definition: "Changes to project plans based upon internal and or external influences on the project. This would include the update to the project plan file, as well as the communication to the team."
// Ours, printed from the slots below, name: "Make each change to a project's plan"
// Ours, printed from the slots below, definition: "Make each change to a project's plan, so that a project's plan is altered on purpose, and what depended on the old way still works. What is altered is stated by the project record. Why it is made is stated by the work item record and the project record. Whom and what it touches is stated by the project stakeholder register record and the project record. What could go wrong is stated by nothing, because no record says what could go wrong when a project is altered part way. How it is undone is stated by nothing, because no record keeps how such a change to a project is undone. It is approved only by the decision rights record. That it took hold is shown by the project record. It starts when a request to start a project arrives, a project milestone falls due or a project's end date arrives. It reads the project and work item records. It is held to the portfolio governance and decision rights records. The capabilities agent performs it. It writes the project record."
export const e13_2_3_4_7: Element = {
  id: "13.2.3.4.7", level: 5, parent: E13_2_3_4,
  pcf_id: 21456,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: Project, words: "a project's plan" }, {
    from_to: proposed({ record: Project }, TEMPLATE_DRAFT),
    reason: proposed([{ record: WorkItem }, { record: Project }], TEMPLATE_DRAFT),
    touches: proposed([{ record: ProjectStakeholderRegister }, { record: Project }], TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when a project is altered part way" }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record keeps how such a change to a project is undone" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: Project }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Project, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: WorkItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16417, name: "Review and report project performance"
// APQC PCF 8.0, element 16417, definition: "Measuring the performance of a business project against key performance indicators including the project scope, schedule, quality, cost, and risk criteria. Identify any deviations from the plan. Assess the impact of these deviations on the project, as well as on the overall program. Report results to key stakeholders."
// Ours, printed from the slots below, name: "Review the performance of each project"
// Ours, printed from the slots below, definition: "Review the performance of each project, so that where each project falls short is seen while there is still time to act. What was expected is stated by the project record and the metric record. What happened is stated by the metric reading record and the project record. How far apart the two are is project performance, which activity 13.2.3.5 computes. Why they differ is stated by nothing, because no record says why a project is late or over its budget. What is done about it is stated by the project record. It starts when the project record is written or the metric record is written. It reads the project, metric, metric reading and budget records. It is held to the portfolio governance and decision rights records. The capabilities agent performs it. It computes project performance."
export const e13_2_3_5: Element = {
  id: "13.2.3.5", level: 4, parent: E13_2_3,
  pcf_id: 16417,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.53), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: ProjectPerformance, words: "each project" }, {
    expected: proposed([{ record: Project }, { record: Metric }], TEMPLATE_DRAFT),
    happened: proposed([{ record: MetricReading }, { record: Project }], TEMPLATE_DRAFT),
    gap: proposed({ computed: ProjectPerformanceComputation, from: E13_2_3_5 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why a project is late or over its budget" }, TEMPLATE_DRAFT),
    answer: proposed({ record: Project }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProjectPerformance, type: "computed", place: "inside", by: ProjectPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Metric, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16418, name: "Close projects"
// APQC PCF 8.0, element 16418, definition: "Settling each contract. Close each contract applicable to the project or project phase. Finalize all activities across all of the process groups in order to formally close the project or a project phase."
// Ours, printed from the slots below, name: "Close the project for work that has reached its end"
// Ours, printed from the slots below, definition: "Close the project for work that has reached its end, so that work that has reached its end is finished once, on time, for what was agreed. What it makes is stated by the project record. What is in it and out of it is stated by the project record. When it starts and ends is stated by the project record. The money and hours it may use are stated by the project record. Who works on it is stated by the project record. What could stop it is stated by the risk record. The result is accepted only by the decision rights record. It starts when the project performance record is written. It reads the project, metric reading and project performance records. It is held to the portfolio governance and decision rights records. The founder performs it. It writes the project record."
export const e13_2_3_6: Element = {
  id: "13.2.3.6", level: 4, parent: E13_2_3,
  pcf_id: 16418,
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("close", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProjectTemplate, { of: Project, words: "work that has reached its end" }, {
    result: proposed({ record: Project }, TEMPLATE_DRAFT),
    scope: proposed({ record: Project }, TEMPLATE_DRAFT),
    dates: proposed({ record: Project }, TEMPLATE_DRAFT),
    cost: proposed({ record: Project }, TEMPLATE_DRAFT),
    people: proposed({ record: Project }, TEMPLATE_DRAFT),
    risks: proposed({ record: Risk }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Project, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: ProjectPerformance, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PortfolioGovernanceDecision, source: E13_2_3 },
    { ref: DecisionRights, source: E13_2_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("formally close the project", DEFINITION_CUE, 0.79, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
