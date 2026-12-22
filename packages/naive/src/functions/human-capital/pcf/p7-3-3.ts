// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_3, E7_3_3, E7_3_3_4 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, ClassificationTemplate, CompetenceTemplate, DecisionTemplate, PlanTemplate, PolicyTemplate, TrainingTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Role } from "../../../records/types/role.record.ts";
import { Skill } from "../../../records/types/skill.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { TrainingPlan } from "../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../records/types/training-record.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const BudgetVarianceComputation = owed("budget-variance", "computation", "a computation with no module yet");
const PerformanceReview = owed("performance-review", "record-type", "the function views name it; its schema is not built");
const HumanCapitalAgent = owed("human-capital-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const DevelopmentNeedNamed = owed("development-need-named", "trigger", "an event with no module yet", "a review names a development need");
const SuccessorNamed = owed("successor-named", "trigger", "an event with no module yet", "the team plan names a successor");

// APQC PCF 8.0, element 10472, name: "Manage employee career development"
// APQC PCF 8.0, element 10472, definition: "Establishing employee development guidelines. Lay out career paths and plans for individual employees. Manage the development of their skills to enhance their skills, ability, and knowledge."
// Ours, printed from the slots below, name: "Manage the plan for each person's growth in skills and career"
// Ours, printed from the slots below, definition: "Manage the plan for each person's growth in skills and career, so that those who work on each person's growth in skills and career reach one result by a date, and each knows their part. The result it is meant to reach is stated by the performance review record and the team plan record. The work that gets there is stated by the training plan record. Who does each part is stated by the training plan record. By when each part is done is stated by the training plan record. The money and hours it may use are stated by the training plan record and the budget record. What it takes for granted is stated by nothing, because no record says what the plan for growth takes for granted. Whether it is on course is seen from the training record. It is approved only by the decision rights record. It starts when a review names a development need or the team plan names a successor. It reads the people, skill, team plan, performance review and budget records. It is held to the decision rights record. The human capital agent performs it. It writes the training plan record."
export const e7_3_3: Element = {
  id: "7.3.3", level: 3, parent: E7_3,
  pcf_id: 10472,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.6), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: TrainingPlan, words: "each person's growth in skills and career" }, {
    result: proposed([{ record: PerformanceReview }, { record: TeamPlan }], TEMPLATE_DRAFT),
    work: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    who: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    cost: proposed([{ record: TrainingPlan }, { record: Budget }], TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what the plan for growth takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingPlan, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Skill, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: PerformanceReview, place: "inside" },
    { record: Budget, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: DevelopmentNeedNamed },
    { kind: "event", ref: SuccessorNamed },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to enhance their skills , ability , and knowledge", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10487, name: "Define employee development guidelines"
// APQC PCF 8.0, element 10487, definition: "Outlining the guidelines for development of employees. Design development policies and procedures to identify areas of growth for employees, either in their current position or in preparation for future roles. Include topics related to knowledge and skill development."
// Ours, printed from the slots below, name: "Set the policy on paying for people's learning"
// Ours, printed from the slots below, definition: "Set the policy on paying for people's learning, so that every case of paying for people's learning is decided the same way, without asking each time. The rules are stated by the training plan record. Whom and what they bind is stated by the training plan record. The figures it fixes are stated by the training plan record and the budget record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from budget variance, which activity 9.1.2.5 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by the training plan record. It starts when a review names a development need or the team plan names a successor. It reads the budget record. It is held to the decision rights record. The human capital agent performs it. It writes the training plan record."
export const e7_3_3_1: Element = {
  id: "7.3.3.1", level: 4, parent: E7_3_3,
  pcf_id: 10487,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: TrainingPlan, words: "paying for people's learning" }, {
    rules: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    binds: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    limits: proposed([{ record: TrainingPlan }, { record: Budget }], TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: BudgetVarianceComputation }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Budget, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E7_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10488, name: "Develop employee career plans and career paths"
// APQC PCF 8.0, element 10488, definition: "Designing a future career path for the employees that encourages them to explore and gather information."
// Ours, printed from the slots below, name: "Draw up the plan for each person's career"
// Ours, printed from the slots below, definition: "Draw up the plan for each person's career, so that those who work on each person's career reach one result by a date, and each knows their part. The result it is meant to reach is stated by the performance review record and the team plan record. The work that gets there is stated by the training plan record. Who does each part is stated by the training plan record. By when each part is done is stated by the training plan record. The money and hours it may use are stated by the training plan record. What it takes for granted is stated by nothing, because no record says what a career plan takes for granted. Whether it is on course is seen from the performance review record. It is approved only by the decision rights record. It starts when a review names a development need or the team plan names a successor. It reads the people, team plan and performance review records. It is held to the decision rights record. The human capital agent performs it. It writes the training plan record."
export const e7_3_3_2: Element = {
  id: "7.3.3.2", level: 4, parent: E7_3_3,
  pcf_id: 10488,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: People, words: "each person's career" }, {
    result: proposed([{ record: PerformanceReview }, { record: TeamPlan }], TEMPLATE_DRAFT),
    work: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    who: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    cost: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what a career plan takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: PerformanceReview }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: PerformanceReview, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 17051, name: "Manage employee skill and competency development"
// APQC PCF 8.0, element 17051, definition: "Administering the development of employee skills. Conduct training, coaching and mentoring, job-rotation and cross training, lateral moves, etc. Maintain records of employee skills and competencies."
// Ours, printed from the slots below, name: "Develop each competence of each person in their job"
// Ours, printed from the slots below, definition: "Develop each competence of each person in their job, so that the business knows what each person in their job can be relied on to do, what must be bought or learned, and what others cannot easily copy. The one who has the ability is stated by the skill record. The result it reaches is stated by the performance review record. It has been shown by the training record. What keeps others from copying it is stated by nothing, because no record says what keeps others from copying what one person can do. It rests on the training plan record. It is kept up by the training plan record. It starts when a review names a development need or the team plan names a successor. It reads the people, skill and performance review records. It is held to the decision rights record. The human capital agent performs it. It writes the training plan record."
export const e7_3_3_3: Element = {
  id: "7.3.3.3", level: 4, parent: E7_3_3,
  pcf_id: 17051,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("develop", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CompetenceTemplate, { of: Skill, words: "each person in their job" }, {
    holder: proposed({ record: Skill }, TEMPLATE_DRAFT),
    result: proposed({ record: PerformanceReview }, TEMPLATE_DRAFT),
    proof: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    hard_to_copy: proposed({ none: "no record says what keeps others from copying what one person can do" }, TEMPLATE_DRAFT),
    rests_on: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    upkeep: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Skill, place: "inside" },
    { record: PerformanceReview, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21701, name: "Establish succession plans"
// APQC PCF 8.0, element 21701, definition: "Establishing plans to ensure continuity in critical roles by identifying potential successors and preparing them for future leadership or specialist positions."
// Ours, printed from the slots below, name: "Set the plan for getting successors ready for key roles"
// Ours, printed from the slots below, definition: "Set the plan for getting successors ready for key roles, so that those who work on getting successors ready for key roles reach one result by a date, and each knows their part. The result it is meant to reach is stated by the team plan record. The work that gets there is stated by the training plan record. Who does each part is stated by the training plan record. By when each part is done is stated by the training plan record. The money and hours it may use are stated by the training plan record. What it takes for granted is stated by nothing, because no record says what the plan for successors takes for granted. Whether it is on course is seen from the training record. It is approved only by the decision rights record. It starts when a review names a development need or the team plan names a successor. It reads the team plan and people records. It is held to the decision rights record. The human capital agent performs it. It writes the training plan record."
export const e7_3_3_4: Element = {
  id: "7.3.3.4", level: 4, parent: E7_3_3,
  pcf_id: 21701,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: TrainingPlan, words: "getting successors ready for key roles" }, {
    result: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    work: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    who: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    cost: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what the plan for successors takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure continuity in critical roles by identifying potential successors", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21702, name: "Identify critical roles"
// APQC PCF 8.0, element 21702, definition: "Determining roles that are essential to organizational performance or continuity and that require succession planning."
// Ours, printed from the slots below, name: "Make the classification of roles by how hard they are to do without"
// Ours, printed from the slots below, definition: "Make the classification of roles by how hard they are to do without, so that two people put the same roles by how hard they are to do without in the same group. The groups are stated by the training plan record. Which group is part of which is stated by nothing, because no record ranks one key role above another. What puts a thing in a group is stated by the team plan record. Who relies on it is stated by the training plan record. It is changed only by the decision rights record. It starts when a review names a development need or the team plan names a successor. It reads the team plan record. It is held to the decision rights record. The human capital agent performs it. It writes the training plan record."
export const e7_3_3_4_1: Element = {
  id: "7.3.3.4.1", level: 5, parent: E7_3_3_4,
  pcf_id: 21702,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.59), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ClassificationTemplate, { of: Role, words: "roles by how hard they are to do without" }, {
    groups: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    order: proposed({ none: "no record ranks one key role above another" }, TEMPLATE_DRAFT),
    test: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    used_by: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: TeamPlan, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21703, name: "Select potential successors"
// APQC PCF 8.0, element 21703, definition: "Identifying and selecting employees with the potential to assume critical roles based on defined criteria and future capability requirements."
// Ours, printed from the slots below, name: "Make the decision about who could take over a key role"
// Ours, printed from the slots below, definition: "Make the decision about who could take over a key role, so that the choice about who could take over a key role is made once, by the one who may make it, for reasons that can be read later. The question is stated by the training plan record. What could be chosen is stated by the people record. The options are judged by the team plan record. What is known about each option is stated by the performance review record. Who may decide is stated by the decision rights record. What follows from it is stated by the training plan record. It starts when a review names a development need or the team plan names a successor. It reads the team plan and people records. It is held to the decision rights record. The human capital agent performs it. It writes the training plan record."
export const e7_3_3_4_2: Element = {
  id: "7.3.3.4.2", level: 5, parent: E7_3_3_4,
  pcf_id: 21703,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: People, words: "who could take over a key role" }, {
    question: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    options: proposed({ record: People }, TEMPLATE_DRAFT),
    criteria: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    evidence: proposed({ record: PerformanceReview }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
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

// APQC PCF 8.0, element 21704, name: "Develop and implement individual succession plans"
// APQC PCF 8.0, element 21704, definition: "Creating and executing development plans for identified successors to prepare them for future roles through targeted learning and experience opportunities."
// Ours, printed from the slots below, name: "Plan and give the training in a key role a person may take over"
// Ours, printed from the slots below, definition: "Plan and give the training in a key role a person may take over, so that people can do what a key role a person may take over asks of them, and not only recall it. What people cannot do yet is stated by the training plan record. Who is trained is stated by the training plan record. What they learn is stated by the training plan record. When it happens, and who gives it, is stated by the training plan record. That they can do it now is shown by the training record. It starts when a review names a development need or the team plan names a successor. It reads the training plan and people records. It is held to the decision rights record. The human capital agent performs it. It writes the training plan record."
export const e7_3_3_4_3: Element = {
  id: "7.3.3.4.3", level: 5, parent: E7_3_3_4,
  pcf_id: 21704,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("plan and give", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TrainingTemplate, { of: TrainingPlan, words: "a key role a person may take over" }, {
    gap: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    who: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    content: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    when: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    worked: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TrainingPlan, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21705, name: "Review and update succession plans"
// APQC PCF 8.0, element 21705, definition: "Reviewing succession plans on a regular basis and updating them to reflect changes in roles, talent, organizational priorities, and performance outcomes."
// Ours, printed from the slots below, name: "Make the assessment of each plan for who takes over a key role"
// Ours, printed from the slots below, definition: "Make the assessment of each plan for who takes over a key role, so that whether each plan for who takes over a key role is good enough is known from evidence, and something is done about it. What is looked at is stated by the training plan record. It is held against the team plan record and the people record. The evidence is stated by the training record. What was found is stated by the training plan record. Who judges is stated by the decision rights record. What is done about it is stated by the training plan record. It starts when a review names a development need or the team plan names a successor. It reads the training plan, team plan and people records. It is held to the decision rights record. The human capital agent performs it. It writes the training plan record."
export const e7_3_3_4_4: Element = {
  id: "7.3.3.4.4", level: 5, parent: E7_3_3_4,
  pcf_id: 21705,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: TrainingPlan, words: "each plan for who takes over a key role" }, {
    of: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    against: proposed([{ record: TeamPlan }, { record: People }], TEMPLATE_DRAFT),
    evidence: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    found: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TrainingPlan, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to reflect changes in roles , talent , organizational priorities , and performance outcomes", DEFINITION_CUE, 0.82),
  arrows: derived(readersOfWhatItWrites),
};
