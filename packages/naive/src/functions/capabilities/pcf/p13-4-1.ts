// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E13_4, E13_4_1, E13_4_1_8, E13_4_2_9, E13_4_3_4 } from "./handles.ts";
import { E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, BusinessEnvironment, CapabilityTemplate, ChangeTemplate, ClassificationTemplate, DecisionTemplate, InformationTemplate, MetricTemplate, OrganizationStructure, PlanTemplate, ResourceTemplate, RiskTemplate, RoleTemplate, StakeholderTemplate, VisionTemplate } from "../../metamodel/head-nouns.ts";
import { DataModel } from "../../../records/types/data-model.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { OrgUnit } from "../../../records/types/org-unit.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { ProjectStakeholderRegister } from "../../../records/types/project-stakeholder-register.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ChangeAdoptionComputation = owed("change-adoption", "computation", "a computation with no module yet");
const ChangePlan = owed("change-plan", "record-type", "the function views name it; its schema is not built");
const EmployeeSurveyResponse = owed("employee-survey-response", "record-type", "the function views name it; its schema is not built");
const ChangeBudgetRequest = owed("change-budget", "request", "a request kind with no module yet", "change budget");
const RegisterRiskRequest = owed("register-risk", "request", "a request kind with no module yet", "register risk");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ChangeRequested = owed("change-requested", "trigger", "a request with no module yet", "a request for change arrives");
const ProcessChangeProjectOpened = owed("process-change-project-opened", "trigger", "an event with no module yet", "a project of kind process change is opened");
const ProcessRedesigned = owed("process-redesigned", "trigger", "an event with no module yet", "a process is redesigned");

// APQC PCF 8.0, element 21457, name: "Plan for change"
// APQC PCF 8.0, element 21457, definition: "Evaluating impact and planning change activities. Spanning the lifecycle of change from initial concept, to designing, implementing, and sustaining the change, change planning identifies the activities to engage and enable the stakeholders and all impacted by the change. Change plans should address the interplay between people, process, technology, and knowledge to guide the transition, or transformation, from current state to the future state."
// Ours, printed from the slots below, name: "Write the plan for a change to how the business works"
// Ours, printed from the slots below, definition: "Write the plan for a change to how the business works, so that those who work on a change to how the business works reach one result by a date, and each knows their part. The result it is meant to reach is stated by the change plan record. The work that gets there is stated by the change plan record. Who does each part is stated by the change plan record. By when each part is done is stated by the change plan record and the project record. The money and hours it may use are stated by a change budget request that activity 13.4.2.9 raises. What it takes for granted is stated by the change plan record. Whether it is on course is seen from change adoption, which activity 13.4.3.4 computes. It is approved only by the decision rights record. It starts when a request for change arrives, a process is redesigned or a project of kind process change is opened. It reads the project, process, people, team plan, goal and risk records. It is held to the decision rights record. The capabilities agent performs it. It writes the change plan, project stakeholder register and metric records. It raises a request to register risk."
export const e13_4_1: Element = {
  id: "13.4.1", level: 3, parent: E13_4,
  pcf_id: 21457,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: ChangePlan, words: "a change to how the business works" }, {
    result: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    work: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    who: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    dates: proposed([{ record: ChangePlan }, { record: Project }], TEMPLATE_DRAFT),
    cost: proposed({ request: ChangeBudgetRequest, raised_by: E13_4_2_9 }, TEMPLATE_DRAFT),
    assumptions: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    progress: proposed({ computed: ChangeAdoptionComputation, from: E13_4_3_4 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ChangePlan, type: "stored", place: "inside" },
    { record: ProjectStakeholderRegister, type: "stored", place: "inside" },
    { record: RegisterRiskRequest, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Process, place: "inside" },
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Risk, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "request", ref: ChangeRequested },
    { kind: "event", ref: ProcessRedesigned },
    { kind: "event", ref: ProcessChangeProjectOpened },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to engage and enable the stakeholders and all impacted by the change", DEFINITION_CUE, 0.81, ["grounded"]),
  arrows: proposed([{"to":E5_4_2,"kind":"control"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 11140, name: "Determine stakeholders"
// APQC PCF 8.0, element 11140, definition: "Identifying and communicating with shareholders affected by the change. Consider internal and external stakeholders that will be affected by the change. Determine the amount of influence the change will have on them. Ensure the involvement of these stakeholders in the change process by effectively communicating with them."
// Ours, printed from the slots below, name: "Name each stakeholder of a change"
// Ours, printed from the slots below, definition: "Name each stakeholder of a change, so that those who can affect a change, or are affected by it, are known and answered in time. The person or organization is stated by the project stakeholder register record. The role it holds is stated by the project stakeholder register record. What it stands to gain or lose is stated by the project stakeholder register record. How much it can do is stated by the project stakeholder register record. How far it agrees today is the project stakeholder register record. What the business owes it is stated by the project stakeholder register record. It starts when a request for change arrives, a process is redesigned or a project of kind process change is opened. It reads the project, process and people records. It is held to the decision rights record. The capabilities agent performs it. It writes the project stakeholder register record."
export const e13_4_1_1: Element = {
  id: "13.4.1.1", level: 4, parent: E13_4_1,
  pcf_id: 11140,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.53), content: proposed("name", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StakeholderTemplate, { of: ProjectStakeholderRegister, words: "a change" }, {
    party: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
    role_held: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
    interest: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
    influence: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
    position: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
    owed: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProjectStakeholderRegister, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Process, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11139, name: "Assess readiness for change"
// APQC PCF 8.0, element 11139, definition: "Determining the level of preparedness of the conditions, attitudes, and resources at all levels in the organization needed for change to happen successfully. Define scope of the proposed change. Select the tools for a change readiness assessment."
// Ours, printed from the slots below, name: "Make the assessment of people's readiness for a change"
// Ours, printed from the slots below, definition: "Make the assessment of people's readiness for a change, so that whether people's readiness for a change is good enough is known from evidence, and something is done about it. What is looked at is stated by the people record and the project stakeholder register record. It is held against nothing, because no record says how ready people must be before a change starts. The evidence is stated by the project stakeholder register record and the team plan record. What was found is stated by the change plan record. Who judges is stated by the change plan record. What is done about it is stated by the change plan record. It starts when the project stakeholder register record is written. It reads the project, people, team plan and project stakeholder register records. It is held to the decision rights record. The capabilities agent performs it. It writes the change plan record."
export const e13_4_1_2: Element = {
  id: "13.4.1.2", level: 4, parent: E13_4_1,
  pcf_id: 11139,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ChangePlan, words: "people's readiness for a change" }, {
    of: proposed([{ record: People }, { record: ProjectStakeholderRegister }], TEMPLATE_DRAFT),
    against: proposed({ none: "no record says how ready people must be before a change starts" }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: ProjectStakeholderRegister }, { record: TeamPlan }], TEMPLATE_DRAFT),
    found: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    by: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    next: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangePlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: ProjectStakeholderRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11141, name: "Identify change champion(s)"
// APQC PCF 8.0, element 11141, definition: "Identifying people exhibit an extraordinary interest in the adoption, implementation, and success of the change. Engage champions in each division or team. Define the roles and responsibilities for the change champions. Determine criteria for selecting change champions. Provide training sessions to champions. Reward and recognize champions."
// Ours, printed from the slots below, name: "Find people for each role in winning each team over to a change"
// Ours, printed from the slots below, definition: "Find people for each role in winning each team over to a change, so that every part of winning each team over to a change has one holder who knows it is theirs. What its holder answers for is stated by the change plan record. What its holder may decide is stated by nothing, because no record says what a champion of a change may decide. What its holder must be able to do is stated by the change plan record. Who holds it is stated by the change plan record and the people record. Who oversees it is stated by the change plan record. Who stands in is stated by nothing, because no record names who stands in for a champion of a change. It starts when the project stakeholder register record is written. It reads the people, team plan and project stakeholder register records. It is held to the decision rights record. The capabilities agent performs it. It writes the change plan record."
export const e13_4_1_3: Element = {
  id: "13.4.1.3", level: 4, parent: E13_4_1,
  pcf_id: 11141,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("find people for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RoleTemplate, { of: ChangePlan, words: "winning each team over to a change" }, {
    does: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    may: proposed({ none: "no record says what a champion of a change may decide" }, TEMPLATE_DRAFT),
    needs: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    holder: proposed([{ record: ChangePlan }, { record: People }], TEMPLATE_DRAFT),
    reports_to: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    cover: proposed({ none: "no record names who stands in for a champion of a change" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangePlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: ProjectStakeholderRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11142, name: "Form design team"
// APQC PCF 8.0, element 11142, definition: "Preparing a design team for implementing change throughout the organization."
// Ours, printed from the slots below, name: "Form the organization structure for the team that designs a change"
// Ours, printed from the slots below, definition: "Form the organization structure for the team that designs a change, so that everyone in the team that designs a change knows whom they work with, who decides and where to turn. The groups are stated by the change plan record. Who answers to whom is stated by the change plan record and the people record. The roles in each group are stated by the change plan record. How the groups work together is stated by the change plan record. It is settled, and changed, only by the decision rights record. It starts when a request for change arrives, a process is redesigned or a project of kind process change is opened. It reads the project, people and team plan records. It is held to the decision rights record. The capabilities agent performs it. It writes the change plan record."
export const e13_4_1_4: Element = {
  id: "13.4.1.4", level: 4, parent: E13_4_1,
  pcf_id: 11142,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("form", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(OrganizationStructure, { of: ChangePlan, words: "the team that designs a change" }, {
    units: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    lines: proposed([{ record: ChangePlan }, { record: People }], TEMPLATE_DRAFT),
    roles: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    together: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangePlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11143, name: "Define scope"
// APQC PCF 8.0, element 11143, definition: "Defining the extent of the area or subject matter that the change process deals with or to which it is relevant. Establish a set of tools, processes, skills, and principles for managing the people side of change to achieve the required outcomes of the change process."
// Ours, printed from the slots below, name: "Make the decision about how far a change reaches"
// Ours, printed from the slots below, definition: "Make the decision about how far a change reaches, so that the choice about how far a change reaches is made once, by the one who may make it, for reasons that can be read later. The question is stated by the change plan record. What could be chosen is stated by nothing, because no record holds the wider or narrower changes that were weighed. The options are judged by the goal record. What is known about each option is stated by the project record and the process record. Who may decide is stated by the decision rights record. What follows from it is stated by the change plan record. It starts when a request for change arrives, a process is redesigned or a project of kind process change is opened. It reads the project, process and goal records. It is held to the decision rights record. The capabilities agent performs it. It writes the change plan record."
export const e13_4_1_5: Element = {
  id: "13.4.1.5", level: 4, parent: E13_4_1,
  pcf_id: 11143,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: ChangePlan, words: "how far a change reaches" }, {
    question: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    options: proposed({ none: "no record holds the wider or narrower changes that were weighed" }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Goal }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Project }, { record: Process }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangePlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Process, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("achieve the required outcomes of the change process", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11144, name: "Understand current state"
// APQC PCF 8.0, element 11144, definition: "Using graphical and statistical tools such as pareto diagrams, process flow diagrams, cause-and-effect diagrams, check sheets, histograms, run charts, and scatter diagrams."
// Ours, printed from the slots below, name: "Gather the information about the way the work is done before a change"
// Ours, printed from the slots below, definition: "Gather the information about the way the work is done before a change, so that anyone who may see it can rely on what is on record about the way the work is done before a change. What it says is stated by the change plan record. Where it comes from is stated by the process record and the project record. What it is used for is stated by the change plan record. That it is right is shown by the process record. Who may see and change it is stated by the data model record. How long it is kept is stated by nothing, because no record says how long a change plan is kept. It starts when a request for change arrives, a process is redesigned or a project of kind process change is opened. It reads the project and process records. It is held to the decision rights record. The capabilities agent performs it. It writes the change plan record."
export const e13_4_1_6: Element = {
  id: "13.4.1.6", level: 4, parent: E13_4_1,
  pcf_id: 11144,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.43), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: ChangePlan, words: "the way the work is done before a change" }, {
    holds: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    source: proposed([{ record: Process }, { record: Project }], TEMPLATE_DRAFT),
    used_for: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    correct: proposed({ record: Process }, TEMPLATE_DRAFT),
    access: proposed({ record: DataModel }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long a change plan is kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangePlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Process, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11145, name: "Define future state"
// APQC PCF 8.0, element 11145, definition: "Determining the state or position that the organization wants to be in after the implementation of the change. Gather necessary information about the processes, structures, and cultures. Define resource requirements."
// Ours, printed from the slots below, name: "Describe the vision of the work as it will be done after a change"
// Ours, printed from the slots below, definition: "Describe the vision of the work as it will be done after a change, so that anyone who chooses for the work as it will be done after a change can tell which choice brings the end it is meant to reach closer. What it means to become is stated by the change plan record. The date it is meant for is stated by the change plan record and the project record. Why this end was chosen is stated by the goal record and the change plan record. How it is seen to come closer is change adoption, which activity 13.4.3.4 computes. It is settled, and changed, only by the decision rights record. It starts when a request for change arrives, a process is redesigned or a project of kind process change is opened. It reads the change plan, process and goal records. It is held to the decision rights record. The capabilities agent performs it. It writes the change plan record."
export const e13_4_1_7: Element = {
  id: "13.4.1.7", level: 4, parent: E13_4_1,
  pcf_id: 11145,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("describe", TEMPLATE_DRAFT) },
  object: proposed(objectOf(VisionTemplate, { of: ChangePlan, words: "the work as it will be done after a change" }, {
    end_state: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    horizon: proposed([{ record: ChangePlan }, { record: Project }], TEMPLATE_DRAFT),
    grounds: proposed([{ record: Goal }, { record: ChangePlan }], TEMPLATE_DRAFT),
    progress: proposed({ computed: ChangeAdoptionComputation, from: E13_4_3_4 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangePlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangePlan, place: "inside" },
    { record: Process, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11146, name: "Conduct organizational risk analysis"
// APQC PCF 8.0, element 11146, definition: "Looking beyond the immediate consequences of the threat to a critical asset and placing it in the context of what is important to the organization. Identify the impact of threats to critical assets. Create risk evaluation criteria. Evaluate the impact of threats to critical assets. Incorporate probability into the risk analysis."
// Ours, printed from the slots below, name: "Assess each risk to the business while a change is made"
// Ours, printed from the slots below, definition: "Assess each risk to the business while a change is made, so that what could harm the business while a change is made is answered before it happens. What could happen is stated by a request to register risk that activity 13.4.1.8 raises and the risk record. What would cause it is stated by the risk record. Its likelihood is stated by the risk record. What it would do is stated by the risk record. What is done about it is stated by the risk record. Who answers for it is stated by the risk record. When it is looked at again is stated by the risk record. It starts when the change plan record is written. It reads the change plan, process and risk records. It is held to the decision rights record. The capabilities agent performs it. It raises a request to register risk."
export const e13_4_1_8: Element = {
  id: "13.4.1.8", level: 4, parent: E13_4_1,
  pcf_id: 11146,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("assess", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RiskTemplate, { of: Risk, words: "the business while a change is made" }, {
    event: proposed([{ request: RegisterRiskRequest, raised_by: E13_4_1_8 }, { record: Risk }], TEMPLATE_DRAFT),
    source: proposed({ record: Risk }, TEMPLATE_DRAFT),
    likelihood: proposed({ record: Risk }, TEMPLATE_DRAFT),
    effect: proposed({ record: Risk }, TEMPLATE_DRAFT),
    answer: proposed({ record: Risk }, TEMPLATE_DRAFT),
    owner: proposed({ record: Risk }, TEMPLATE_DRAFT),
    review: proposed({ record: Risk }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RegisterRiskRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangePlan, place: "inside" },
    { record: Process, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11147, name: "Assess cultural context"
// APQC PCF 8.0, element 11147, definition: "Evaluating the culture within the organization. Adopt a quantitative, multidimensional measurement approach of an organization's culture and the aspirations for it. Diagnose cultural activities, enhance leadership sections. Integrate cultures."
// Ours, printed from the slots below, name: "Describe the business environment in the habits and beliefs of the people a change touches"
// Ours, printed from the slots below, definition: "Describe the business environment in the habits and beliefs of the people a change touches, so that the business sees what in the habits and beliefs of the people a change touches can help or hinder its objectives, early enough to act on it. The conditions now are stated by the change plan record. Which way each condition moves is stated by nothing, because no record says which way the habits of the people are moving. What each could do to the business is stated by the change plan record. What shows that it is so is stated by the employee survey response record. What the business does about it is stated by the change plan record. When it is read again is stated by nothing, because no record says when the habits of the people are looked at again. It starts when a request for change arrives, a process is redesigned or a project of kind process change is opened. It reads the people and team plan records. It is held to the decision rights record. The capabilities agent performs it. It writes the change plan record."
export const e13_4_1_9: Element = {
  id: "13.4.1.9", level: 4, parent: E13_4_1,
  pcf_id: 11147,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("describe", TEMPLATE_DRAFT) },
  object: proposed(objectOf(BusinessEnvironment, { of: ChangePlan, words: "the habits and beliefs of the people a change touches" }, {
    conditions: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    direction: proposed({ none: "no record says which way the habits of the people are moving" }, TEMPLATE_DRAFT),
    effect: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    evidence: proposed({ record: EmployeeSurveyResponse }, TEMPLATE_DRAFT),
    answer: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    review: proposed({ none: "no record says when the habits of the people are looked at again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangePlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20143, name: "Identify impacted groups"
// APQC PCF 8.0, element 20143, definition: "Recognizing the impact of threats to critical assets. Determine what groups are impacted by this impact."
// Ours, printed from the slots below, name: "Make the classification of people whose work a change touches"
// Ours, printed from the slots below, definition: "Make the classification of people whose work a change touches, so that two people put the same people whose work a change touches in the same group. The groups are stated by the project stakeholder register record. Which group is part of which is stated by the org unit record and the team plan record. What puts a thing in a group is stated by the change plan record and the process record. Who relies on it is stated by the change plan record. It is changed only by the decision rights record. It starts when the change plan record is written. It reads the change plan, project stakeholder register, process, people and team plan records. It is held to the decision rights record. The capabilities agent performs it. It writes the project stakeholder register record."
export const e13_4_1_10: Element = {
  id: "13.4.1.10", level: 4, parent: E13_4_1,
  pcf_id: 20143,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ClassificationTemplate, { of: ProjectStakeholderRegister, words: "people whose work a change touches" }, {
    groups: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
    order: proposed([{ record: OrgUnit }, { record: TeamPlan }], TEMPLATE_DRAFT),
    test: proposed([{ record: ChangePlan }, { record: Process }], TEMPLATE_DRAFT),
    used_by: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProjectStakeholderRegister, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangePlan, place: "inside" },
    { record: ProjectStakeholderRegister, place: "inside" },
    { record: Process, place: "inside" },
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20144, name: "Determine degree/extent of impact"
// APQC PCF 8.0, element 20144, definition: "Evaluating the impact of threats to critical assets. Determine what assets will be impacted by the change."
// Ours, printed from the slots below, name: "Size up each change to each group's daily work"
// Ours, printed from the slots below, definition: "Size up each change to each group's daily work, so that each group's daily work is altered on purpose, and what depended on the old way still works. What is altered is stated by the change plan record. Why it is made is stated by the change plan record. Whom and what it touches is stated by the change plan record and the project stakeholder register record. What could go wrong is stated by the risk record. How it is undone is stated by nothing, because the change plan holds no way back to the old way of working. It is approved only by the decision rights record. That it took hold is shown by change adoption, which activity 13.4.3.4 computes. It starts when the project stakeholder register record is written. It reads the change plan, project stakeholder register and process records. It is held to the decision rights record. The capabilities agent performs it. It writes the change plan record."
export const e13_4_1_11: Element = {
  id: "13.4.1.11", level: 4, parent: E13_4_1,
  pcf_id: 20144,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("size up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: ChangePlan, words: "each group's daily work" }, {
    from_to: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    reason: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    touches: proposed([{ record: ChangePlan }, { record: ProjectStakeholderRegister }], TEMPLATE_DRAFT),
    risk: proposed({ record: Risk }, TEMPLATE_DRAFT),
    back: proposed({ none: "the change plan holds no way back to the old way of working" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ computed: ChangeAdoptionComputation, from: E13_4_3_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangePlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangePlan, place: "inside" },
    { record: ProjectStakeholderRegister, place: "inside" },
    { record: Process, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11148, name: "Establish accountability for change management"
// APQC PCF 8.0, element 11148, definition: "Identifying and assigning the people accountable for effective change management. Hold managers accountable for ensuring change happens systematically and rigorously. Ensure that certain behaviors are rewarded or reprimanded accordingly."
// Ours, printed from the slots below, name: "Assign each role in answering for the result of a change"
// Ours, printed from the slots below, definition: "Assign each role in answering for the result of a change, so that every part of answering for the result of a change has one holder who knows it is theirs. What its holder answers for is stated by the change plan record. What its holder may decide is stated by the decision rights record. What its holder must be able to do is stated by nothing, because no record says what a person who answers for a change must be able to do. Who holds it is stated by the change plan record and the people record. Who oversees it is stated by the people record. Who stands in is stated by nothing, because no record names who stands in for the person who answers for a change. It starts when a request for change arrives, a process is redesigned or a project of kind process change is opened. It reads the project and people records. It is held to the decision rights record. The capabilities agent performs it. It writes the change plan record."
export const e13_4_1_12: Element = {
  id: "13.4.1.12", level: 4, parent: E13_4_1,
  pcf_id: 11148,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("assign", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RoleTemplate, { of: ChangePlan, words: "answering for the result of a change" }, {
    does: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    may: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    needs: proposed({ none: "no record says what a person who answers for a change must be able to do" }, TEMPLATE_DRAFT),
    holder: proposed([{ record: ChangePlan }, { record: People }], TEMPLATE_DRAFT),
    reports_to: proposed({ record: People }, TEMPLATE_DRAFT),
    cover: proposed({ none: "no record names who stands in for the person who answers for a change" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangePlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E13_4_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11149, name: "Identify barriers to change"
// APQC PCF 8.0, element 11149, definition: "Recognizing the circumstances or obstacles that keep the organization from progressing. Identify who and what are the resources resisting change. Identify integration failures, threats by competitive forces, and complexity failures."
// Ours, printed from the slots below, name: "Find each risk to getting a change accepted"
// Ours, printed from the slots below, definition: "Find each risk to getting a change accepted, so that what could harm getting a change accepted is answered before it happens. What could happen is stated by the change plan record. What would cause it is stated by the change plan record and the project stakeholder register record. Its likelihood is stated by nothing, because the change plan names what stands in the way but not how likely it is to stop the change. What it would do is stated by the change plan record. What is done about it is stated by the change plan record. Who answers for it is stated by the change plan record. When it is looked at again is stated by nothing, because no record says when the barriers to a change are looked at again. It starts when the project stakeholder register record is written. It reads the change plan, project stakeholder register and risk records. It is held to the decision rights record. The capabilities agent performs it. It writes the change plan record."
export const e13_4_1_13: Element = {
  id: "13.4.1.13", level: 4, parent: E13_4_1,
  pcf_id: 11149,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("find", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RiskTemplate, { of: ChangePlan, words: "getting a change accepted" }, {
    event: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    source: proposed([{ record: ChangePlan }, { record: ProjectStakeholderRegister }], TEMPLATE_DRAFT),
    likelihood: proposed({ none: "the change plan names what stands in the way but not how likely it is to stop the change" }, TEMPLATE_DRAFT),
    effect: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    answer: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    owner: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    review: proposed({ none: "no record says when the barriers to a change are looked at again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangePlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangePlan, place: "inside" },
    { record: ProjectStakeholderRegister, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11150, name: "Determine change enablers"
// APQC PCF 8.0, element 11150, definition: "Identifying the person(s) or thing(s)responsible for making the change possible. Consider factors such as interdependence of efforts, reward to the integrators, sharing of power and responsibility, and employee understanding of why change is essential."
// Ours, printed from the slots below, name: "Find the capability for making a change happen"
// Ours, printed from the slots below, definition: "Find the capability for making a change happen, so that the business can do what making a change happen asks of it when it is needed. What it lets the business do is stated by the change plan record. How well it can do it today is stated by the change plan record. How well it needs to is stated by the change plan record. It rests on the change plan record and the project stakeholder register record. What the shortfall costs is stated by nothing, because no record says what it costs when nothing helps a change along. Who answers for it is stated by the change plan record. It starts when the project stakeholder register record is written. It reads the change plan and project stakeholder register records. It is held to the decision rights record. The capabilities agent performs it. It writes the change plan record."
export const e13_4_1_14: Element = {
  id: "13.4.1.14", level: 4, parent: E13_4_1,
  pcf_id: 11150,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.52), content: proposed("find", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CapabilityTemplate, { of: ChangePlan, words: "making a change happen" }, {
    does: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    level: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    needed: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    rests_on: proposed([{ record: ChangePlan }, { record: ProjectStakeholderRegister }], TEMPLATE_DRAFT),
    shortfall: proposed({ none: "no record says what it costs when nothing helps a change along" }, TEMPLATE_DRAFT),
    owner: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangePlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangePlan, place: "inside" },
    { record: ProjectStakeholderRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11151, name: "Identify resources and develop measures"
// APQC PCF 8.0, element 11151, definition: "Recognizing the resource requirements, and developing measures for change. Identify the financial, material, human, and informational resources needed to successfully implement the change. Develop programs, campaigns, etc. for establishing the change within the organization."
// Ours, printed from the slots below, name: "List the resources for a change"
// Ours, printed from the slots below, definition: "List the resources for a change, so that the work of a change is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by the change plan record. What is there is stated by the team plan record and the project record. When it is needed is stated by the change plan record. Where it comes from is stated by the team plan record and a change budget request that activity 13.4.2.9 raises. What it costs is stated by a change budget request that activity 13.4.2.9 raises. What happens when there is not enough is stated by nothing, because no record says what gives way when a change is short of people or money. Its other object is each metric of a change, so that how a change is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the metric record. It is worked out by the metric record. The latest reading is the metric reading record. Later readings are compared with nothing, because no record says which reading the later ones are compared with. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when a request for change arrives, a process is redesigned or a project of kind process change is opened. It reads the change plan, project, team plan and goal records. It is held to the decision rights record. The capabilities agent performs it. It writes the change plan and metric records."
export const e13_4_1_15: Element = {
  id: "13.4.1.15", level: 4, parent: E13_4_1,
  pcf_id: 11151,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("list", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ResourceTemplate, { of: ChangePlan, words: "a change" }, {
    what: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    have: proposed([{ record: TeamPlan }, { record: Project }], TEMPLATE_DRAFT),
    when: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    from: proposed([{ record: TeamPlan }, { request: ChangeBudgetRequest, raised_by: E13_4_2_9 }], TEMPLATE_DRAFT),
    cost: proposed({ request: ChangeBudgetRequest, raised_by: E13_4_2_9 }, TEMPLATE_DRAFT),
    short: proposed({ none: "no record says what gives way when a change is short of people or money" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(MetricTemplate, { of: Metric, words: "a change" }, {
      question: proposed({ record: Metric }, TEMPLATE_DRAFT),
      measured: proposed({ record: Metric }, TEMPLATE_DRAFT),
      calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
      latest: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
      baseline: proposed({ none: "no record says which reading the later ones are compared with" }, TEMPLATE_DRAFT),
      target: proposed({ record: Metric }, TEMPLATE_DRAFT),
      owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ChangePlan, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangePlan, place: "inside" },
    { record: Project, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
