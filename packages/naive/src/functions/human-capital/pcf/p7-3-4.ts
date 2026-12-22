// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E7_3, E7_3_4, E7_3_4_1, E7_3_4_6, E7_3_4_7 } from "./handles.ts";
import { E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, ClassificationTemplate, CompetenceTemplate, InformationTemplate, NeedTemplate, ProcessTemplate, ProgramTemplate, RelationshipTemplate, TrainingTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Party } from "../../../records/types/party.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { Postmortem } from "../../../records/types/postmortem.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Role } from "../../../records/types/role.record.ts";
import { Skill } from "../../../records/types/skill.record.ts";
import { TrainingPlan } from "../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../records/types/training-record.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const DevelopmentNeedsComputation = owed("development-needs", "computation", "a computation with no module yet");
const LearningEvaluationComputation = owed("learning-evaluation", "computation", "a computation with no module yet");
const DevelopmentNeeds = owed("development-needs", "record-type", "a derived record type with no module yet");
const LearningEvaluation = owed("learning-evaluation", "record-type", "a derived record type with no module yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const HumanCapitalAgent = owed("human-capital-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CertificateNearExpiry = owed("certificate-near-expiry", "trigger", "a schedule with no module yet", "a certificate nears expiry");
const TrainingPlanAdopted = owed("training-plan-adopted", "trigger", "an event with no module yet", "a training plan is adopted");

// APQC PCF 8.0, element 10473, name: "Develop and train employees"
// APQC PCF 8.0, element 10473, definition: "Establish organizational development needs for employees. Creating a link between employee and organizational development needs."
// Ours, printed from the slots below, name: "Plan and run the training in the business's work"
// Ours, printed from the slots below, definition: "Plan and run the training in the business's work, so that people can do what the business's work asks of them, and not only recall it. What people cannot do yet is stated by development needs, which activity 7.3.4.1 computes. Who is trained is stated by the training plan record. What they learn is stated by the training plan record. When it happens, and who gives it, is stated by the training plan record. That they can do it now is shown by learning evaluation, which activity 7.3.4.7 computes. It starts when a training plan is adopted or a certificate nears expiry. It reads the skill, people, process, postmortem, goal and obligation records. The human capital agent performs it. It writes the training record and training plan records. It computes development needs and learning evaluation."
export const e7_3_4: Element = {
  id: "7.3.4", level: 3, parent: E7_3,
  pcf_id: 10473,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.58), content: proposed("plan and run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TrainingTemplate, { of: Skill, words: "the business's work" }, {
    gap: proposed({ computed: DevelopmentNeedsComputation, from: E7_3_4_1 }, TEMPLATE_DRAFT),
    who: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    content: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    when: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    worked: proposed({ computed: LearningEvaluationComputation, from: E7_3_4_7 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: TrainingRecord, type: "stored", place: "inside" },
    { record: TrainingPlan, type: "stored", place: "inside" },
    { record: DevelopmentNeeds, type: "computed", place: "inside", by: DevelopmentNeedsComputation },
    { record: LearningEvaluation, type: "computed", place: "inside", by: LearningEvaluationComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Skill, place: "inside" },
    { record: People, place: "inside" },
    { record: Process, place: "inside" },
    { record: Postmortem, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: TrainingPlanAdopted },
    { kind: "schedule", ref: CertificateNearExpiry },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E5_4_2,"kind":"mechanism"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 21706, name: "Align organizational development needs to employees"
// APQC PCF 8.0, element 21706, definition: "Identifying the skills, competencies, and knowledge required by the organization to achieve its strategic goals and ensuring employees' growth directly contributes to achieving those goals."
// Ours, printed from the slots below, name: "Work out each need of the business's goals for missing skills"
// Ours, printed from the slots below, definition: "Work out each need of the business's goals for missing skills, so that the business can tell which needs of the business's goals for missing skills are worth meeting, and when one has been met. Who has it is stated by the goal record. What is lacking is stated by development needs, which activity 7.3.4.1 computes. Whether it is needed or wanted is stated by nothing, because no record tells the skills a goal cannot do without from those that would only help. How often it is felt, and what it costs, is stated by the skill record. How it is met today is stated by the skill record and the people record. That it is real is shown by the goal record. What would count as met is stated by the skill record. It starts when a training plan is adopted or a certificate nears expiry. It reads the goal, skill and people records. The human capital agent performs it. It computes development needs."
export const e7_3_4_1: Element = {
  id: "7.3.4.1", level: 4, parent: E7_3_4,
  pcf_id: 21706,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(NeedTemplate, { of: Goal, words: "the business's goals for missing skills" }, {
    who: proposed({ record: Goal }, TEMPLATE_DRAFT),
    lack: proposed({ computed: DevelopmentNeedsComputation, from: E7_3_4_1 }, TEMPLATE_DRAFT),
    kind: proposed({ none: "no record tells the skills a goal cannot do without from those that would only help" }, TEMPLATE_DRAFT),
    weight: proposed({ record: Skill }, TEMPLATE_DRAFT),
    met_today: proposed([{ record: Skill }, { record: People }], TEMPLATE_DRAFT),
    evidence: proposed({ record: Goal }, TEMPLATE_DRAFT),
    met_when: proposed({ record: Skill }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DevelopmentNeeds, type: "computed", place: "inside", by: DevelopmentNeedsComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Skill, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16940, name: "Define employee competencies and skills"
// APQC PCF 8.0, element 16940, definition: "Defining the skills, knowledge, abilities, and attributes needed to achieve the desired core capabilities and competencies of the organization."
// Ours, printed from the slots below, name: "Define each competence of the person a role calls for"
// Ours, printed from the slots below, definition: "Define each competence of the person a role calls for, so that the business knows what the person a role calls for can be relied on to do, what must be bought or learned, and what others cannot easily copy. The one who has the ability is stated by the role record and the people record. The result it reaches is stated by the process record. It has been shown by the training record. What keeps others from copying it is stated by nothing, because no record says what keeps others from copying what a role calls for. It rests on the skill record. It is kept up by the training plan record. It starts when a training plan is adopted or a certificate nears expiry. It reads the skill, people and process records. The human capital agent performs it. It writes the training plan record."
export const e7_3_4_2: Element = {
  id: "7.3.4.2", level: 4, parent: E7_3_4,
  pcf_id: 16940,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CompetenceTemplate, { of: Skill, words: "the person a role calls for" }, {
    holder: proposed([{ record: Role }, { record: People }], TEMPLATE_DRAFT),
    result: proposed({ record: Process }, TEMPLATE_DRAFT),
    proof: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    hard_to_copy: proposed({ none: "no record says what keeps others from copying what a role calls for" }, TEMPLATE_DRAFT),
    rests_on: proposed({ record: Skill }, TEMPLATE_DRAFT),
    upkeep: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Skill, place: "inside" },
    { record: People, place: "inside" },
    { record: Process, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("achieve the desired core capabilities", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10491, name: "Align learning programs with competencies and skills"
// APQC PCF 8.0, element 10491, definition: "Aligning the learning programs with the core capabilities and competencies of the organization. Contextualize the training programs so that employees can expand their knowledge base and add new skills in line with the core competencies of the organization."
// Ours, printed from the slots below, name: "Set the classification of learning programs by the skill each one builds"
// Ours, printed from the slots below, definition: "Set the classification of learning programs by the skill each one builds, so that two people put the same learning programs by the skill each one builds in the same group. The groups are stated by the skill record. Which group is part of which is stated by nothing, because the skills stand side by side and none is part of another. What puts a thing in a group is stated by the training plan record. Who relies on it is stated by the training plan record. It is changed only by the decision rights record. It starts when a training plan is adopted or a certificate nears expiry. It reads the training plan and skill records. The human capital agent performs it. It writes the training plan record."
export const e7_3_4_3: Element = {
  id: "7.3.4.3", level: 4, parent: E7_3_4,
  pcf_id: 10491,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ClassificationTemplate, { of: TrainingPlan, words: "learning programs by the skill each one builds" }, {
    groups: proposed({ record: Skill }, TEMPLATE_DRAFT),
    order: proposed({ none: "the skills stand side by side and none is part of another" }, TEMPLATE_DRAFT),
    test: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    used_by: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TrainingPlan, place: "inside" },
    { record: Skill, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10492, name: "Establish training needs by analysis of required and available skills"
// APQC PCF 8.0, element 10492, definition: "Determining the training necessitated by business processes, using an examination of skill sets that are needed by the organization and those already possessed. Examine the various skills required by individual employees. Design training in light of the availability of resources to provide specific segments of training."
// Ours, printed from the slots below, name: "Find each need of each person for training"
// Ours, printed from the slots below, definition: "Find each need of each person for training, so that the business can tell which needs of each person for training are worth meeting, and when one has been met. Who has it is stated by the training plan record. What is lacking is stated by the training plan record and development needs, which activity 7.3.4.1 computes. Whether it is needed or wanted is stated by nothing, because no record tells the training a person must have from what they would like. How often it is felt, and what it costs, is stated by the training plan record. How it is met today is stated by the skill record. That it is real is shown by the skill record, the process record and the postmortem record. What would count as met is stated by the training plan record. It starts when the development needs record is written. It reads the development needs, skill, people, process and postmortem records. The human capital agent performs it. It writes the training plan record."
export const e7_3_4_4: Element = {
  id: "7.3.4.4", level: 4, parent: E7_3_4,
  pcf_id: 10492,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.58), content: proposed("find", TEMPLATE_DRAFT) },
  object: proposed(objectOf(NeedTemplate, { of: TrainingPlan, words: "each person for training" }, {
    who: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    lack: proposed([{ record: TrainingPlan }, { computed: DevelopmentNeedsComputation, from: E7_3_4_1 }], TEMPLATE_DRAFT),
    kind: proposed({ none: "no record tells the training a person must have from what they would like" }, TEMPLATE_DRAFT),
    weight: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    met_today: proposed({ record: Skill }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Skill }, { record: Process }, { record: Postmortem }], TEMPLATE_DRAFT),
    met_when: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: DevelopmentNeeds, place: "inside" },
    { record: Skill, place: "inside" },
    { record: People, place: "inside" },
    { record: Process, place: "inside" },
    { record: Postmortem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10493, name: "Develop, conduct, and manage employee and/or management training programs"
// APQC PCF 8.0, element 10493, definition: "Creating, implementing, and managing the programs for training employees. Create and design sessions on the basis of the needs and the availability of the skills. Conduct the sessions in person or virtually. Manage all aspects related to the training programs. Consider including literacy training, interpersonal skills training, technical training, problem-solving training, diversity or sensitivity training, etc."
// Ours, printed from the slots below, name: "Develop and run the program for teaching people what their work asks of them"
// Ours, printed from the slots below, definition: "Develop and run the program for teaching people what their work asks of them, so that the separate work on teaching people what their work asks of them adds up to one lasting benefit. The benefit it serves is stated by the training plan record. The work it holds together is stated by the training plan record. Who takes part is stated by the people record. The rules it runs by are stated by the training plan record. The money it may use is stated by the training plan record. Whether the benefit comes is seen from learning evaluation, which activity 7.3.4.7 computes. It is changed or ended only by the decision rights record. It starts when the training plan record is written. It reads the training plan and people records. The human capital agent performs it. It writes the training record record."
export const e7_3_4_5: Element = {
  id: "7.3.4.5", level: 4, parent: E7_3_4,
  pcf_id: 10493,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.6), content: proposed("develop and run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProgramTemplate, { of: TrainingPlan, words: "teaching people what their work asks of them" }, {
    benefit: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    work: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    members: proposed({ record: People }, TEMPLATE_DRAFT),
    rules: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    cost: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    progress: proposed({ computed: LearningEvaluationComputation, from: E7_3_4_7 }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingRecord, type: "stored", place: "inside" }], CONTRACT_CHOICE),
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

// APQC PCF 8.0, element 20125, name: "Manage examinations and certifications"
// APQC PCF 8.0, element 20125, definition: "Managing identified training programs for employees. Engage with industries to provide certifications, administer certification test, and maintain active certification."
// Ours, printed from the slots below, name: "Manage the process for testing and certifying what people can do"
// Ours, printed from the slots below, definition: "Manage the process for testing and certifying what people can do, so that testing and certifying what people can do comes out the same way each time, whoever does the work. What starts it is stated by the training plan record and the training record. What it takes in is stated by the training record and the people record. The steps are stated by nothing, because the steps for testing and certifying people are not written down yet. The rules it is held to are stated by the obligation record. What comes out is stated by the training record. Whether it goes right is seen from the training record. Who answers for it is stated by the training plan record. It starts when a training plan is adopted or a certificate nears expiry. It reads the training record, people and obligation records. The human capital agent performs it. It writes the training record record."
export const e7_3_4_6: Element = {
  id: "7.3.4.6", level: 4, parent: E7_3_4,
  pcf_id: 20125,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: TrainingRecord, words: "testing and certifying what people can do" }, {
    start: proposed([{ record: TrainingPlan }, { record: TrainingRecord }], TEMPLATE_DRAFT),
    uses: proposed([{ record: TrainingRecord }, { record: People }], TEMPLATE_DRAFT),
    steps: proposed({ none: "the steps for testing and certifying people are not written down yet" }, TEMPLATE_DRAFT),
    rules: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    result: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    watched: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    owner: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingRecord, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TrainingRecord, place: "inside" },
    { record: People, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20126, name: "Liaise with external certification authorities"
// APQC PCF 8.0, element 20126, definition: "Coordinating with third party certification authorities to provide training and certifications for necessary skills."
// Ours, printed from the slots below, name: "Keep up the relationship with the bodies that certify people's skills"
// Ours, printed from the slots below, definition: "Keep up the relationship with the bodies that certify people's skills, so that the bodies that certify people's skills and the business both keep getting what they stay for. The other side is stated by the party record. What the business gets from it is stated by the training record. What the business owes them is stated by nothing, because no record says what the business owes a certifying body. Who speaks to them, and how often, is stated by nothing, because no record says who speaks to a certifying body. What has passed between them is stated by the training record. How it stands now is seen from nothing, because no record says how things stand with a certifying body. It starts when a training plan is adopted or a certificate nears expiry. It reads the obligation record. The founder performs it. It writes the training record record."
export const e7_3_4_6_1: Element = {
  id: "7.3.4.6.1", level: 5, parent: E7_3_4_6,
  pcf_id: 20126,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RelationshipTemplate, { of: Party, words: "the bodies that certify people's skills" }, {
    party: proposed({ record: Party }, TEMPLATE_DRAFT),
    gives: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    owed: proposed({ none: "no record says what the business owes a certifying body" }, TEMPLATE_DRAFT),
    contact: proposed({ none: "no record says who speaks to a certifying body" }, TEMPLATE_DRAFT),
    history: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    health: proposed({ none: "no record says how things stand with a certifying body" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingRecord, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Obligation, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to provide training and certifications for necessary skills", DEFINITION_CUE, 0.91, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20127, name: "Administer certification tests"
// APQC PCF 8.0, element 20127, definition: "Providing tests to the workforce that will satisfy completion of certifications."
// Ours, printed from the slots below, name: "Give the assessment of a person's skill in a certificate test"
// Ours, printed from the slots below, definition: "Give the assessment of a person's skill in a certificate test, so that whether a person's skill in a certificate test is good enough is known from evidence, and something is done about it. What is looked at is stated by the people record. It is held against the training plan record. The evidence is stated by the training record. What was found is stated by the training record. Who judges is stated by the training record. What is done about it is stated by the training record. It starts when a training plan is adopted or a certificate nears expiry. It reads the training plan and people records. The human capital agent performs it. It writes the training record record."
export const e7_3_4_6_2: Element = {
  id: "7.3.4.6.2", level: 5, parent: E7_3_4_6,
  pcf_id: 20127,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("give", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: TrainingRecord, words: "a person's skill in a certificate test" }, {
    of: proposed({ record: People }, TEMPLATE_DRAFT),
    against: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    evidence: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    found: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    by: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    next: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingRecord, type: "stored", place: "inside" }], CONTRACT_CHOICE),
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

// APQC PCF 8.0, element 20128, name: "Appraise experience qualifications"
// APQC PCF 8.0, element 20128, definition: "Ascertaining the experience level needed to qualify for a specific job or certification within the organization. Some certificates require practical experience as well as training programs."
// Ours, printed from the slots below, name: "Make the assessment of a person's experience for a job or a certificate"
// Ours, printed from the slots below, definition: "Make the assessment of a person's experience for a job or a certificate, so that whether a person's experience for a job or a certificate is good enough is known from evidence, and something is done about it. What is looked at is stated by the people record. It is held against nothing, because the experience a job or a certificate asks for is not written down yet. The evidence is stated by the training record. What was found is stated by the training record. Who judges is stated by the decision rights record. What is done about it is stated by the training record. It starts when a training plan is adopted or a certificate nears expiry. It reads the training record and people records. The human capital agent performs it. It writes the training record record."
export const e7_3_4_6_3: Element = {
  id: "7.3.4.6.3", level: 5, parent: E7_3_4_6,
  pcf_id: 20128,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: TrainingRecord, words: "a person's experience for a job or a certificate" }, {
    of: proposed({ record: People }, TEMPLATE_DRAFT),
    against: proposed({ none: "the experience a job or a certificate asks for is not written down yet" }, TEMPLATE_DRAFT),
    evidence: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    found: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingRecord, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TrainingRecord, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20129, name: "Administer certificate issue and maintenance"
// APQC PCF 8.0, element 20129, definition: "Administering certificates to all candidates that have successfully met experience qualifications, and passed all tests necessary to obtain the certificate."
// Ours, printed from the slots below, name: "Issue and keep up the information about the certificates people hold"
// Ours, printed from the slots below, definition: "Issue and keep up the information about the certificates people hold, so that anyone who may see it can rely on what is on record about the certificates people hold. What it says is stated by the training record. Where it comes from is stated by the training record. What it is used for is stated by the obligation record. That it is right is shown by the training record. Who may see and change it is stated by the permission record. How long it is kept is stated by the training record. It starts when a training plan is adopted or a certificate nears expiry. It reads the training record and obligation records. The human capital agent performs it. It writes the training record record."
export const e7_3_4_6_4: Element = {
  id: "7.3.4.6.4", level: 5, parent: E7_3_4_6,
  pcf_id: 20129,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.48), content: proposed("issue and keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: TrainingRecord, words: "the certificates people hold" }, {
    holds: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    source: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    used_for: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    correct: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingRecord, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TrainingRecord, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21436, name: "Monitor and evaluate learning programs"
// APQC PCF 8.0, element 21436, definition: "Oversight of the organization's learning programs. This process also includes the effectiveness of these programs."
// Ours, printed from the slots below, name: "Make the assessment of each learning program"
// Ours, printed from the slots below, definition: "Make the assessment of each learning program, so that whether each learning program is good enough is known from evidence, and something is done about it. What is looked at is stated by the training plan record. It is held against the training plan record. The evidence is stated by the training record. What was found is stated by learning evaluation, which activity 7.3.4.7 computes. Who judges is stated by the decision rights record. What is done about it is stated by the training plan record. It starts when the training plan record is written or the training record record is written. It reads the training plan and training record records. The human capital agent performs it. It computes learning evaluation."
export const e7_3_4_7: Element = {
  id: "7.3.4.7", level: 4, parent: E7_3_4,
  pcf_id: 21436,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: TrainingPlan, words: "each learning program" }, {
    of: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    against: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    evidence: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    found: proposed({ computed: LearningEvaluationComputation, from: E7_3_4_7 }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LearningEvaluation, type: "computed", place: "inside", by: LearningEvaluationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TrainingPlan, place: "inside" },
    { record: TrainingRecord, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
