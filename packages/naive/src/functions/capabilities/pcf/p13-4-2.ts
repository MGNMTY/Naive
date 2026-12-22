// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E13_4, E13_4_2, E13_4_2_3, E13_4_2_6, E13_4_2_8, E13_4_2_9, E13_4_3_4 } from "./handles.ts";
import { E5_3_3 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, BudgetTemplate, CommunicationTemplate, CompensationTemplate, DesignTemplate, MetricTemplate, PlanTemplate, RoleTemplate, TrainingTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { OrgUnit } from "../../../records/types/org-unit.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { ProjectStakeholderRegister } from "../../../records/types/project-stakeholder-register.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { Skill } from "../../../records/types/skill.record.ts";
import { StrategicInitiative } from "../../../records/types/strategic-initiative.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { TrainingPlan } from "../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../records/types/training-record.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const BudgetVarianceComputation = owed("budget-variance", "computation", "a computation with no module yet");
const ChangeAdoptionComputation = owed("change-adoption", "computation", "a computation with no module yet");
const ChangePlan = owed("change-plan", "record-type", "the function views name it; its schema is not built");
const CompensationPlan = owed("compensation-plan", "record-type", "the function views name it; its schema is not built");
const ChangeBudgetRequest = owed("change-budget", "request", "a request kind with no module yet", "change budget");
const TrainingAndRolesRequest = owed("training-and-roles", "request", "a request kind with no module yet", "training and roles");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ChangePlanAccepted = owed("change-plan-accepted", "trigger", "an event with no module yet", "the change plan is accepted");

// APQC PCF 8.0, element 11135, name: "Design the change"
// APQC PCF 8.0, element 11135, definition: "Developing plans for change management, training, communication, and rewards/incentives. Establish metrics for measuring the change adoption. Clarify new roles for employees. Identify budgets."
// Ours, printed from the slots below, name: "Make the design of a change and the help people get with it"
// Ours, printed from the slots below, definition: "Make the design of a change and the help people get with it, so that whoever makes a change and the help people get with it knows what to make, and it does what it is for once made. What it must do is stated by the change plan record. Its parts, and how they fit, are stated by the change plan record. How it behaves in use is stated by the change plan record. What it must stay within is stated by a change budget request that activity 13.4.2.9 raises and the budget record. Why this was chosen is stated by the change plan record and the goal record. That it works is shown by change adoption, which activity 13.4.3.4 computes. It is approved only by the decision rights record. It starts when the change plan is accepted. It reads the change plan, strategic initiative, project and budget records. It is held to the decision rights record. The capabilities agent performs it. It writes the change plan and metric records. It raises a training and roles request and a change budget request."
export const e13_4_2: Element = {
  id: "13.4.2", level: 3, parent: E13_4,
  pcf_id: 11135,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: ChangePlan, words: "a change and the help people get with it" }, {
    does: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    made_of: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    behaves: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    limits: proposed([{ request: ChangeBudgetRequest, raised_by: E13_4_2_9 }, { record: Budget }], TEMPLATE_DRAFT),
    why: proposed([{ record: ChangePlan }, { record: Goal }], TEMPLATE_DRAFT),
    shown_by: proposed({ computed: ChangeAdoptionComputation, from: E13_4_3_4 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ChangePlan, type: "stored", place: "inside" },
    { record: TrainingAndRolesRequest, type: "stored", place: "inside" },
    { record: ChangeBudgetRequest, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ChangePlan, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: Project, place: "inside" },
    { record: Budget, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: ChangePlanAccepted }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E5_3_3,"kind":"control"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 11152, name: "Assess connection to other initiatives"
// APQC PCF 8.0, element 11152, definition: "Correlating the change initiative with the other initiatives. Create an alignment between the goals and objectives of the change process and that of the other initiatives."
// Ours, printed from the slots below, name: "Make the assessment of the fit between a change and other work under way"
// Ours, printed from the slots below, definition: "Make the assessment of the fit between a change and other work under way, so that whether the fit between a change and other work under way is good enough is known from evidence, and something is done about it. What is looked at is stated by the strategic initiative record and the project record. It is held against the change plan record. The evidence is stated by the strategic initiative record and the project record. What was found is stated by the change plan record. Who judges is stated by the change plan record. What is done about it is stated by the change plan record. It starts when the change plan is accepted. It reads the change plan, strategic initiative and project records. It is held to the decision rights record. The capabilities agent performs it. It writes the change plan record."
export const e13_4_2_1: Element = {
  id: "13.4.2.1", level: 4, parent: E13_4_2,
  pcf_id: 11152,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.63), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ChangePlan, words: "the fit between a change and other work under way" }, {
    of: proposed([{ record: StrategicInitiative }, { record: Project }], TEMPLATE_DRAFT),
    against: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: StrategicInitiative }, { record: Project }], TEMPLATE_DRAFT),
    found: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    by: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    next: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangePlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangePlan, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: Project, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11153, name: "Develop change management plans"
// APQC PCF 8.0, element 11153, definition: "Creating a detailed structure summary for the purposes of managing the change. Demonstrate the reasons for the change. Define the type and scope of change. Form a change management team. Create a communication plan."
// Ours, printed from the slots below, name: "Write the plan for carrying people through a change"
// Ours, printed from the slots below, definition: "Write the plan for carrying people through a change, so that those who work on carrying people through a change reach one result by a date, and each knows their part. The result it is meant to reach is stated by the change plan record. The work that gets there is stated by the change plan record. Who does each part is stated by the change plan record. By when each part is done is stated by the change plan record. The money and hours it may use are stated by a change budget request that activity 13.4.2.9 raises. What it takes for granted is stated by the change plan record. Whether it is on course is seen from change adoption, which activity 13.4.3.4 computes. It is approved only by the decision rights record. It starts when the change plan is accepted. It reads the change plan and project records. It is held to the decision rights record. The capabilities agent performs it. It writes the change plan record."
export const e13_4_2_2: Element = {
  id: "13.4.2.2", level: 4, parent: E13_4_2,
  pcf_id: 11153,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: ChangePlan, words: "carrying people through a change" }, {
    result: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    work: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    who: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    cost: proposed({ request: ChangeBudgetRequest, raised_by: E13_4_2_9 }, TEMPLATE_DRAFT),
    assumptions: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    progress: proposed({ computed: ChangeAdoptionComputation, from: E13_4_3_4 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangePlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangePlan, place: "inside" },
    { record: Project, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11154, name: "Develop training plan"
// APQC PCF 8.0, element 11154, definition: "Creating a detailed summary of all the actions relevant to teaching a person a particular skill or type of behavior. Determine who will deliver the training. Determine when and where the apprentice or trainee needs to go to receive the structured component of the training."
// Ours, printed from the slots below, name: "Plan the training in the new way of working"
// Ours, printed from the slots below, definition: "Plan the training in the new way of working, so that people can do what the new way of working asks of them, and not only recall it. What people cannot do yet is stated by the change plan record and a training and roles request that activity 13.4.2.3 raises. Who is trained is stated by the change plan record and the project stakeholder register record. What they learn is stated by a training and roles request that activity 13.4.2.3 raises. When it happens, and who gives it, is stated by the training plan record. That they can do it now is shown by the training record. It starts when the change plan record is written. It reads the change plan record. It is held to the decision rights record. The capabilities agent performs it. It raises a training and roles request."
export const e13_4_2_3: Element = {
  id: "13.4.2.3", level: 4, parent: E13_4_2,
  pcf_id: 11154,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("plan", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TrainingTemplate, { of: TrainingAndRolesRequest, words: "the new way of working" }, {
    gap: proposed([{ record: ChangePlan }, { request: TrainingAndRolesRequest, raised_by: E13_4_2_3 }], TEMPLATE_DRAFT),
    who: proposed([{ record: ChangePlan }, { record: ProjectStakeholderRegister }], TEMPLATE_DRAFT),
    content: proposed({ request: TrainingAndRolesRequest, raised_by: E13_4_2_3 }, TEMPLATE_DRAFT),
    when: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    worked: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingAndRolesRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ChangePlan, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11155, name: "Develop communication plan"
// APQC PCF 8.0, element 11155, definition: "Developing a plan for imparting or exchanging information relevant the to change. Define goals, objectives, and audience. Gather tools for all communications."
// Ours, printed from the slots below, name: "Plan the communication about a change"
// Ours, printed from the slots below, definition: "Plan the communication about a change, so that the people a change matters to know what they need to know, in time to use it. Whom it is for is stated by the change plan record and the project stakeholder register record. What it says is stated by the change plan record. In whose name it is sent is stated by the change plan record. Where and when it reaches them is stated by the change plan record. What it changed is seen from the project stakeholder register record and change adoption, which activity 13.4.3.4 computes. It goes out only once approved by the decision rights record. It starts when the change plan is accepted. It reads the change plan record. It is held to the decision rights record. The capabilities agent performs it. It writes the change plan record."
export const e13_4_2_4: Element = {
  id: "13.4.2.4", level: 4, parent: E13_4_2,
  pcf_id: 11155,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("plan", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: ChangePlan, words: "a change" }, {
    audience: proposed([{ record: ChangePlan }, { record: ProjectStakeholderRegister }], TEMPLATE_DRAFT),
    message: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    sender: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    channel: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    effect: proposed([{ record: ProjectStakeholderRegister }, { computed: ChangeAdoptionComputation, from: E13_4_3_4 }], TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangePlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ChangePlan, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20145, name: "Assign change champion(s)"
// APQC PCF 8.0, element 20145, definition: "Utilizing champions that have been trained to carry out needed changes. Engage champions to communicate roles and responsibilities for the change."
// Ours, printed from the slots below, name: "Assign each role in speaking for a change in each team"
// Ours, printed from the slots below, definition: "Assign each role in speaking for a change in each team, so that every part of speaking for a change in each team has one holder who knows it is theirs. What its holder answers for is stated by the change plan record. What its holder may decide is stated by nothing, because no record says what a champion of a change may decide. What its holder must be able to do is stated by the change plan record. Who holds it is stated by the change plan record. Who oversees it is stated by the change plan record. Who stands in is stated by nothing, because no record names who stands in for a champion of a change. It starts when the change plan is accepted. It reads the change plan record. It is held to the decision rights record. The capabilities agent performs it. It writes the change plan record."
export const e13_4_2_5: Element = {
  id: "13.4.2.5", level: 4, parent: E13_4_2,
  pcf_id: 20145,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("assign", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RoleTemplate, { of: ChangePlan, words: "speaking for a change in each team" }, {
    does: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    may: proposed({ none: "no record says what a champion of a change may decide" }, TEMPLATE_DRAFT),
    needs: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    holder: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    reports_to: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    cover: proposed({ none: "no record names who stands in for a champion of a change" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangePlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ChangePlan, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11156, name: "Develop rewards/incentives plan"
// APQC PCF 8.0, element 11156, definition: "Creating and designing the plan for rewarding the employees exhibiting the desired behavior. Specify rewards in recognition of service, effort, or achievement regarding the change, including bonuses, compensation, stock options, profit sharing, vacations, and flexible time."
// Ours, printed from the slots below, name: "Plan the compensation for taking up a change"
// Ours, printed from the slots below, definition: "Plan the compensation for taking up a change, so that people are paid fairly and on time for taking up a change, in a way the business can afford. Who receives it is stated by the change plan record. What is given, and how much, is stated by a training and roles request that activity 13.4.2.6 raises. What earns it is stated by the change plan record. The rule that sets it is stated by the compensation plan record. When it is given is stated by nothing, because no record says when a reward for taking up a change is given. It is approved only by the decision rights record. It starts when the change plan record is written. It reads the change plan and budget records. It is held to the decision rights record. The capabilities agent performs it. It raises a training and roles request."
export const e13_4_2_6: Element = {
  id: "13.4.2.6", level: 4, parent: E13_4_2,
  pcf_id: 11156,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("plan", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CompensationTemplate, { of: TrainingAndRolesRequest, words: "taking up a change" }, {
    who: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    what: proposed({ request: TrainingAndRolesRequest, raised_by: E13_4_2_6 }, TEMPLATE_DRAFT),
    for: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    rule: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    when: proposed({ none: "no record says when a reward for taking up a change is given" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingAndRolesRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangePlan, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11157, name: "Establish change adoption measures"
// APQC PCF 8.0, element 11157, definition: "Establishing a system or standard of measurement for measuring the adoption of the change. Consider activities such as the number of people who have adopted the change, how quickly have they adopted, number of unique adopters, and adopters by teams/divisions."
// Ours, printed from the slots below, name: "Set each metric of the take-up of a change"
// Ours, printed from the slots below, definition: "Set each metric of the take-up of a change, so that how the take-up of a change is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the metric record. It is worked out by the metric record. The latest reading is the metric reading record. Later readings are compared with nothing, because no record says which reading the later ones are compared with. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when the change plan record is written. It reads the change plan record. It is held to the decision rights record. The capabilities agent performs it. It writes the metric record."
export const e13_4_2_7: Element = {
  id: "13.4.2.7", level: 4, parent: E13_4_2,
  pcf_id: 11157,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: Metric, words: "the take-up of a change" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed({ record: Metric }, TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    baseline: proposed({ none: "no record says which reading the later ones are compared with" }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Metric, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ChangePlan, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11158, name: "Establish/Clarify new roles"
// APQC PCF 8.0, element 11158, definition: "Establishing and explaining the new roles to employees. Assign roles and responsibilities to resources."
// Ours, printed from the slots below, name: "Settle each role in the work as it is done after a change"
// Ours, printed from the slots below, definition: "Settle each role in the work as it is done after a change, so that every part of the work as it is done after a change has one holder who knows it is theirs. What its holder answers for is stated by a training and roles request that activity 13.4.2.8 raises. What its holder may decide is stated by the decision rights record and the team plan record. What its holder must be able to do is stated by the skill record. Who holds it is stated by the team plan record and the people record. Who oversees it is stated by the people record and the org unit record. Who stands in is stated by nothing, because no record names who stands in for a person in a new role. It starts when the change plan record is written. It reads the change plan record. It is held to the decision rights record. The capabilities agent performs it. It raises a training and roles request."
export const e13_4_2_8: Element = {
  id: "13.4.2.8", level: 4, parent: E13_4_2,
  pcf_id: 11158,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.62), content: proposed("settle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RoleTemplate, { of: TrainingAndRolesRequest, words: "the work as it is done after a change" }, {
    does: proposed({ request: TrainingAndRolesRequest, raised_by: E13_4_2_8 }, TEMPLATE_DRAFT),
    may: proposed([{ record: DecisionRights }, { record: TeamPlan }], TEMPLATE_DRAFT),
    needs: proposed({ record: Skill }, TEMPLATE_DRAFT),
    holder: proposed([{ record: TeamPlan }, { record: People }], TEMPLATE_DRAFT),
    reports_to: proposed([{ record: People }, { record: OrgUnit }], TEMPLATE_DRAFT),
    cover: proposed({ none: "no record names who stands in for a person in a new role" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingAndRolesRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ChangePlan, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11159, name: "Identify budget/roles"
// APQC PCF 8.0, element 11159, definition: "Creating a plan of financial outlay for the newly defined roles. Determine the amount of capital the organization is willing to invest in effectuating these new roles, how would the roles be financed, and what would comprise the ROI from these flows. Coordinate personnel responsible for change management and the finance division."
// Ours, printed from the slots below, name: "Ask for the budget for a change and the new roles it brings"
// Ours, printed from the slots below, definition: "Ask for the budget for a change and the new roles it brings, so that what is spent on a change and the new roles it brings is decided before it is spent. What the money is for is stated by a change budget request that activity 13.4.2.9 raises and the change plan record. How much is stated by a change budget request that activity 13.4.2.9 raises. The period it covers is stated by the budget record. What has been spent is seen from budget variance, which activity 9.1.2.5 computes. What follows when it is overspent is stated by nothing, because no record says what follows when a change costs more than its budget. It is approved, and changed, only by the decision rights record. It starts when the change plan record is written. It reads the change plan, project and budget records. It is held to the decision rights record. The capabilities agent performs it. It raises a change budget request."
export const e13_4_2_9: Element = {
  id: "13.4.2.9", level: 4, parent: E13_4_2,
  pcf_id: 11159,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("ask for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(BudgetTemplate, { of: ChangeBudgetRequest, words: "a change and the new roles it brings" }, {
    for: proposed([{ request: ChangeBudgetRequest, raised_by: E13_4_2_9 }, { record: ChangePlan }], TEMPLATE_DRAFT),
    amount: proposed({ request: ChangeBudgetRequest, raised_by: E13_4_2_9 }, TEMPLATE_DRAFT),
    period: proposed({ record: Budget }, TEMPLATE_DRAFT),
    spent: proposed({ computed: BudgetVarianceComputation }, TEMPLATE_DRAFT),
    over: proposed({ none: "no record says what follows when a change costs more than its budget" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeBudgetRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangePlan, place: "inside" },
    { record: Project, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E13_4_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to invest in effectuating these new roles", DEFINITION_CUE, 0.84, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
