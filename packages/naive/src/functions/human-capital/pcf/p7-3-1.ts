// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_3, E7_3_1, E7_3_1_3 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { PerformanceTemplate, PlanTemplate, ProcessTemplate, TrainingTemplate } from "../../metamodel/head-nouns.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Role } from "../../../records/types/role.record.ts";
import { TrainingPlan } from "../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../records/types/training-record.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const OnboardingProgressComputation = owed("onboarding-progress", "computation", "a computation with no module yet");
const EmploymentContract = owed("employment-contract", "record-type", "the function views name it; its schema is not built");
const OnboardingProgress = owed("onboarding-progress", "record-type", "a derived record type with no module yet");
const ProvisionAccessRequest = owed("provision-access", "request", "a request kind with no module yet", "provision access");
const HumanCapitalAgent = owed("human-capital-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const HireSigned = owed("hire-signed", "trigger", "an event with no module yet", "a hire is signed");

// APQC PCF 8.0, element 10469, name: "Manage employee onboarding"
// APQC PCF 8.0, element 10469, definition: "Creating and maintaining various employee on-boarding programs typically known as induction programs in order to ensure that the new employees are effectively introduced to the organization and its existing employees. Examine and evaluate the performance of these induction programs. Execute these programs on the ground level."
// Ours, printed from the slots below, name: "Run the process for bringing a new person into the business"
// Ours, printed from the slots below, definition: "Run the process for bringing a new person into the business, so that bringing a new person into the business comes out the same way each time, whoever does the work. What starts it is stated by the employment contract record. What it takes in is stated by the role record, the policy record and the process record. The steps are stated by the training plan record. The rules it is held to are stated by the policy record. What comes out is stated by the people record and the training record. Whether it goes right is seen from onboarding progress, which activity 7.3.1.3 computes. Who answers for it is stated by the training plan record. It starts when a hire is signed. It reads the people, role, policy, process and connection records. It is held to the delegation and decision rights records. The human capital agent performs it. It writes the people, training plan and training record records. It raises a request to provision access. It computes onboarding progress."
export const e7_3_1: Element = {
  id: "7.3.1", level: 3, parent: E7_3,
  pcf_id: 10469,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: People, words: "bringing a new person into the business" }, {
    start: proposed({ record: EmploymentContract }, TEMPLATE_DRAFT),
    uses: proposed([{ record: Role }, { record: Policy }, { record: Process }], TEMPLATE_DRAFT),
    steps: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    result: proposed([{ record: People }, { record: TrainingRecord }], TEMPLATE_DRAFT),
    watched: proposed({ computed: OnboardingProgressComputation, from: E7_3_1_3 }, TEMPLATE_DRAFT),
    owner: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: People, type: "stored", place: "inside" },
    { record: TrainingPlan, type: "stored", place: "inside" },
    { record: TrainingRecord, type: "stored", place: "inside" },
    { record: OnboardingProgress, type: "computed", place: "inside", by: OnboardingProgressComputation },
    { record: ProvisionAccessRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Role, place: "inside" },
    { record: Policy, place: "inside" },
    { record: Process, place: "inside" },
    { record: Connection, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: Delegation, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: HireSigned }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure that the new employees are effectively introduced to the organization", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10474, name: "Develop employee onboarding program"
// APQC PCF 8.0, element 10474, definition: "Creating and maintaining a mechanism through which new employees acquire the necessary knowledge, skills, and behaviors to become effective organizational members and insiders. Conduct formal meetings, lectures, videos, printed materials, and/or computer-based orientations to introduce newcomers to their new jobs and the organization."
// Ours, printed from the slots below, name: "Write the plan for a new person's first weeks"
// Ours, printed from the slots below, definition: "Write the plan for a new person's first weeks, so that those who work on a new person's first weeks reach one result by a date, and each knows their part. The result it is meant to reach is stated by the role record. The work that gets there is stated by the training plan record. Who does each part is stated by the training plan record. By when each part is done is stated by the training plan record. The money and hours it may use are stated by the training plan record. What it takes for granted is stated by nothing, because no record says what the plan for the first weeks takes for granted. Whether it is on course is seen from onboarding progress, which activity 7.3.1.3 computes. It is approved only by the decision rights record. It starts when a hire is signed. It reads the role, policy and process records. It is held to the delegation and decision rights records. The human capital agent performs it. It writes the training plan record."
export const e7_3_1_1: Element = {
  id: "7.3.1.1", level: 4, parent: E7_3_1,
  pcf_id: 10474,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: TrainingPlan, words: "a new person's first weeks" }, {
    result: proposed({ record: Role }, TEMPLATE_DRAFT),
    work: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    who: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    cost: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what the plan for the first weeks takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ computed: OnboardingProgressComputation, from: E7_3_1_3 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Role, place: "inside" },
    { record: Policy, place: "inside" },
    { record: Process, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to introduce newcomers to their new jobs and the organization", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 17050, name: "Implement employee onboarding program"
// APQC PCF 8.0, element 17050, definition: "Bringing the employee on-boarding program into effect. Implement Develop employee onboarding program [10474]. Conduct training sessions and employee engagement programs."
// Ours, printed from the slots below, name: "Give the training in a new job here"
// Ours, printed from the slots below, definition: "Give the training in a new job here, so that people can do what a new job here asks of them, and not only recall it. What people cannot do yet is stated by the training plan record. Who is trained is stated by the people record. What they learn is stated by the training plan record and the policy record. When it happens, and who gives it, is stated by the training plan record. That they can do it now is shown by the training record. It starts when the training plan record is written. It reads the training plan, people and connection records. It is held to the delegation and decision rights records. The human capital agent performs it. It writes the people and training record records. It raises a request to provision access."
export const e7_3_1_2: Element = {
  id: "7.3.1.2", level: 4, parent: E7_3_1,
  pcf_id: 17050,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.59), content: proposed("give", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TrainingTemplate, { of: Role, words: "a new job here" }, {
    gap: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    who: proposed({ record: People }, TEMPLATE_DRAFT),
    content: proposed([{ record: TrainingPlan }, { record: Policy }], TEMPLATE_DRAFT),
    when: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    worked: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: People, type: "stored", place: "inside" },
    { record: TrainingRecord, type: "stored", place: "inside" },
    { record: ProvisionAccessRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TrainingPlan, place: "inside" },
    { record: People, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: Delegation, source: E7_3_1 },
    { ref: DecisionRights, source: E7_3_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11243, name: "Monitor and update employee onboarding program"
// APQC PCF 8.0, element 11243, definition: "Assessing the performance and effectiveness of employee on-boarding program. Examine the performance of on-boarding program through feedback and reviews from the new employees. Create web and written forms. Obtain information through face-to-face discussions."
// Ours, printed from the slots below, name: "Track and improve the performance of the way new people are brought in"
// Ours, printed from the slots below, definition: "Track and improve the performance of the way new people are brought in, so that where the way new people are brought in falls short is seen while there is still time to act. What was expected is stated by the training plan record. What happened is stated by the training record. How far apart the two are is onboarding progress, which activity 7.3.1.3 computes. Why they differ is stated by nothing, because no record says why bringing in a new person went slowly. What is done about it is stated by the training plan record. It starts when the training plan record is written, the training record record is written or the people record is written. It reads the training plan, training record and people records. It is held to the delegation and decision rights records. The human capital agent performs it. It computes onboarding progress."
export const e7_3_1_3: Element = {
  id: "7.3.1.3", level: 4, parent: E7_3_1,
  pcf_id: 11243,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.64), content: proposed("track and improve", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: TrainingPlan, words: "the way new people are brought in" }, {
    expected: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    happened: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    gap: proposed({ computed: OnboardingProgressComputation, from: E7_3_1_3 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why bringing in a new person went slowly" }, TEMPLATE_DRAFT),
    answer: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OnboardingProgress, type: "computed", place: "inside", by: OnboardingProgressComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TrainingPlan, place: "inside" },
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
