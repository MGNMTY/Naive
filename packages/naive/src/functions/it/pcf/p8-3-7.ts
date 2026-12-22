// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E8_3, E8_3_7, E8_3_7_2, E8_3_7_3, E8_3_7_4, E8_3_7_5, E8_3_7_6 } from "./handles.ts";
import { E13_7_3 } from "../../capabilities/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VERB_CLASS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ContinuityTemplate, ControlTemplate, PlanTemplate, ProgramTemplate, ProjectTemplate, TrainingTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { ChangeRequest } from "../../../records/types/change-request.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { ContinuityPlan } from "../../../records/types/continuity-plan.record.ts";
import { CorrectiveAction } from "../../../records/types/corrective-action.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { SoftwareRelease } from "../../../records/types/software-release.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { TrainingPlan } from "../../../records/types/training-plan.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ChangeControlConformanceComputation = owed("change-control-conformance", "computation", "a computation with no module yet");
const LearningEvaluationComputation = owed("learning-evaluation", "computation", "a computation with no module yet");
const ItResilienceStrategyDecision = owed("it-resilience-strategy", "decision", "a decision kind with no module yet", "IT resilience strategy");
const ChangeControlConformance = owed("change-control-conformance", "record-type", "a derived record type with no module yet");
const ContinuityPlanRequest = owed("continuity-plan", "request", "a request kind with no module yet", "continuity plan");
const TrainingRequest = owed("training", "request", "a request kind with no module yet", "training");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const ContinuityExerciseDue = owed("continuity-exercise-due", "trigger", "a schedule with no module yet", "a continuity exercise falls due");
const ReleaseDeployed = owed("release-deployed", "trigger", "an event with no module yet", "a release is deployed");

// APQC PCF 8.0, element 20749, name: "Develop and execute IT resilience and continuity operations"
// APQC PCF 8.0, element 20749, definition: "Create and execute a process to rapidly adapt and respond to any internal or external opportunity, demand, disruption, or threat in IT. Maintain continuous IT operations to protect employees, assets, and overall brand equity."
// Ours, printed from the slots below, name: "Run the program for keeping IT ready for a breakdown"
// Ours, printed from the slots below, definition: "Run the program for keeping IT ready for a breakdown, so that the separate work on keeping IT ready for a breakdown adds up to one lasting benefit. The benefit it serves is stated by the IT resilience strategy decision. The work it holds together is stated by the continuity plan record and the change request record. Who takes part is stated by the continuity plan record and the supplier record. The rules it runs by are stated by the policy record. The money it may use is stated by the budget record. Whether the benefit comes is seen from the continuity plan record and change control conformance, which activity 8.3.7.3 computes. It is changed or ended only by the decision rights record. It starts when a release is deployed or a continuity exercise falls due. It reads the change request, software release, continuity plan, supplier and connection records. The IT agent performs it. It raises a continuity plan request and a training request. It computes change control conformance."
export const e8_3_7: Element = {
  id: "8.3.7", level: 3, parent: E8_3,
  pcf_id: 20749,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.38), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProgramTemplate, { of: ItResilienceStrategyDecision, words: "keeping IT ready for a breakdown" }, {
    benefit: proposed({ decision: ItResilienceStrategyDecision }, TEMPLATE_DRAFT),
    work: proposed([{ record: ContinuityPlan }, { record: ChangeRequest }], TEMPLATE_DRAFT),
    members: proposed([{ record: ContinuityPlan }, { record: Supplier }], TEMPLATE_DRAFT),
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    progress: proposed([{ record: ContinuityPlan }, { computed: ChangeControlConformanceComputation, from: E8_3_7_3 }], TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ChangeControlConformance, type: "computed", place: "inside", by: ChangeControlConformanceComputation },
    { record: ContinuityPlanRequest, type: "stored", place: "inside" },
    { record: TrainingRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
    { record: ContinuityPlan, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Connection, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ReleaseDeployed },
    { kind: "schedule", ref: ContinuityExerciseDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to protect employees , assets , and overall brand equity", DEFINITION_CUE, 1),
  arrows: proposed([{"to":E13_7_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20750, name: "Conduct IT resilience improvement projects"
// APQC PCF 8.0, element 20750, definition: "Conducting projects to improve the strategy and process for rapidly adapting to any threat in IT."
// Ours, printed from the slots below, name: "Carry out the project for making IT harder to knock out"
// Ours, printed from the slots below, definition: "Carry out the project for making IT harder to knock out, so that making IT harder to knock out is finished once, on time, for what was agreed. What it makes is stated by the project record. What is in it and out of it is stated by the project record. When it starts and ends is stated by the project record. The money and hours it may use are stated by the project record. Who works on it is stated by the project record. What could stop it is stated by the risk record. The result is accepted only by the decision rights record. It starts when a release is deployed or a continuity exercise falls due. It reads the continuity plan, change control conformance and connection records. The IT agent performs it."
export const e8_3_7_1: Element = {
  id: "8.3.7.1", level: 4, parent: E8_3_7,
  pcf_id: 20750,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProjectTemplate, { of: Project, words: "making IT harder to knock out" }, {
    result: proposed({ record: Project }, TEMPLATE_DRAFT),
    scope: proposed({ record: Project }, TEMPLATE_DRAFT),
    dates: proposed({ record: Project }, TEMPLATE_DRAFT),
    cost: proposed({ record: Project }, TEMPLATE_DRAFT),
    people: proposed({ record: Project }, TEMPLATE_DRAFT),
    risks: proposed({ record: Risk }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: hole("the design proposes resilience improvements as IT projects through Optimize IT resource allocation (8.2.2); no output of this process holds a project"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([
    { record: ContinuityPlan, place: "inside" },
    { record: ChangeControlConformance, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to improve the strategy and process for rapidly adapting to any threat in IT", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20751, name: "Develop, document, and maintain IT business continuity planning"
// APQC PCF 8.0, element 20751, definition: "Develop, document, and maintain plans to ensure uninterrupted operations of critical IT services (for example, ransomware recovery). Determine resources such as specialized personnel, equipment, support infrastructure, third-party access, legal and financial aspects."
// Ours, printed from the slots below, name: "Keep the plan for bringing critical IT services back after a disaster"
// Ours, printed from the slots below, definition: "Keep the plan for bringing critical IT services back after a disaster, so that those who work on bringing critical IT services back after a disaster reach one result by a date, and each knows their part. The result it is meant to reach is stated by the continuity plan record. The work that gets there is stated by a continuity plan request that activity 8.3.7.2 raises. Who does each part is stated by the continuity plan record. By when each part is done is stated by the continuity plan record. The money and hours it may use are stated by nothing, because a continuity plan names no money and no hours. What it takes for granted is stated by the continuity plan record. Whether it is on course is seen from the continuity plan record. It is approved only by the decision rights record. It starts when a release is deployed or a continuity exercise falls due. It reads the continuity plan, supplier and connection records. The IT agent performs it. It raises a continuity plan request."
export const e8_3_7_2: Element = {
  id: "8.3.7.2", level: 4, parent: E8_3_7,
  pcf_id: 20751,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: ContinuityPlan, words: "bringing critical IT services back after a disaster" }, {
    result: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    work: proposed({ request: ContinuityPlanRequest, raised_by: E8_3_7_2 }, TEMPLATE_DRAFT),
    who: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    cost: proposed({ none: "a continuity plan names no money and no hours" }, TEMPLATE_DRAFT),
    assumptions: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    progress: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ContinuityPlanRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ContinuityPlan, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure uninterrupted operations of critical IT services ( for example", DEFINITION_CUE, 0.99),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20752, name: "Implement and enforce change control procedures"
// APQC PCF 8.0, element 20752, definition: "Implement and enforce procedures and policies in order to control changes in IT services and solutions. Manage changes in a rational and predictable manner for optimum resource utilization."
// Ours, printed from the slots below, name: "Enforce the controls on changes to running systems"
// Ours, printed from the slots below, definition: "Enforce the controls on changes to running systems, so that a mistake or a fraud in changes to running systems is stopped, or seen soon after. The risk it holds down is stated by the change request record. What it checks or limits is stated by the change request record. It is performed by the decision rights record. When it runs is stated by the software release record. That it ran is shown by change control conformance, which activity 8.3.7.3 computes. What follows when it fails is stated by the corrective action record. It starts when a release is deployed or a continuity exercise falls due. It reads the change request and software release records. The IT agent performs it. It computes change control conformance."
export const e8_3_7_3: Element = {
  id: "8.3.7.3", level: 4, parent: E8_3_7,
  pcf_id: 20752,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("enforce", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: ChangeRequest, words: "changes to running systems" }, {
    risk: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    check: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    when: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: ChangeControlConformanceComputation, from: E8_3_7_3 }, TEMPLATE_DRAFT),
    failed: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeControlConformance, type: "computed", place: "inside", by: ChangeControlConformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20753, name: "Execute recurring IT service provider business continuity"
// APQC PCF 8.0, element 20753, definition: "Review and implement resources (including external parties) necessary to support uninterrupted operations of critical IT services."
// Ours, printed from the slots below, name: "Rehearse the continuity of each IT service that a supplier runs for the business"
// Ours, printed from the slots below, definition: "Rehearse the continuity of each IT service that a supplier runs for the business, so that each IT service that a supplier runs for the business keeps going, or comes back in time, when something breaks. What must not stop is stated by the connection record. What could stop it is stated by the connection record. How long it may stop is stated by the continuity plan record. How it is brought back is stated by the continuity plan record. It is set in motion by nothing, because no record names who may say that an IT recovery has begun. That it works is shown by a continuity plan request that activity 8.3.7.4 raises. It starts when a release is deployed or a continuity exercise falls due. It reads the continuity plan, supplier and connection records. The IT agent performs it. It raises a continuity plan request."
export const e8_3_7_4: Element = {
  id: "8.3.7.4", level: 4, parent: E8_3_7,
  pcf_id: 20753,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.56), content: proposed("rehearse", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ContinuityTemplate, { of: Supplier, words: "each IT service that a supplier runs for the business" }, {
    vital: proposed({ record: Connection }, TEMPLATE_DRAFT),
    threats: proposed({ record: Connection }, TEMPLATE_DRAFT),
    time: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    way: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    declared_by: proposed({ none: "no record names who may say that an IT recovery has begun" }, TEMPLATE_DRAFT),
    tested: proposed({ request: ContinuityPlanRequest, raised_by: E8_3_7_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ContinuityPlanRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ContinuityPlan, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support uninterrupted operations of critical IT services", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20754, name: "Provide IT resilience training"
// APQC PCF 8.0, element 20754, definition: "Conduct and manage employee training programs on IT resilience so that prospective risks can be avoided."
// Ours, printed from the slots below, name: "Give the training in keeping work going when IT fails"
// Ours, printed from the slots below, definition: "Give the training in keeping work going when IT fails, so that people can do what keeping work going when IT fails asks of them, and not only recall it. What people cannot do yet is stated by a continuity plan request that activity 8.3.7.6 raises. Who is trained is stated by a training request that activity 8.3.7.5 raises. What they learn is stated by the continuity plan record. When it happens, and who gives it, is stated by the training plan record. That they can do it now is shown by learning evaluation, which activity 7.3.4.7 computes. It starts when a release is deployed or a continuity exercise falls due. It reads the continuity plan record. The IT agent performs it. It raises a training request."
export const e8_3_7_5: Element = {
  id: "8.3.7.5", level: 4, parent: E8_3_7,
  pcf_id: 20754,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.59), content: proposed("give", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TrainingTemplate, { of: ContinuityPlan, words: "keeping work going when IT fails" }, {
    gap: proposed({ request: ContinuityPlanRequest, raised_by: E8_3_7_6 }, TEMPLATE_DRAFT),
    who: proposed({ request: TrainingRequest, raised_by: E8_3_7_5 }, TEMPLATE_DRAFT),
    content: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    when: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    worked: proposed({ computed: LearningEvaluationComputation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ContinuityPlan, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20755, name: "Execute recurring IT business operations continuity"
// APQC PCF 8.0, element 20755, definition: "Implement regular resources supporting uninterrupted operations of critical IT services."
// Ours, printed from the slots below, name: "Rehearse the continuity of the daily work that depends on IT"
// Ours, printed from the slots below, definition: "Rehearse the continuity of the daily work that depends on IT, so that the daily work that depends on IT keeps going, or comes back in time, when something breaks. What must not stop is stated by the continuity plan record. What could stop it is stated by the connection record. How long it may stop is stated by the continuity plan record. How it is brought back is stated by the continuity plan record. It is set in motion by nothing, because no record names who may say that an IT recovery has begun. That it works is shown by a continuity plan request that activity 8.3.7.6 raises. It starts when a release is deployed or a continuity exercise falls due. It reads the continuity plan and connection records. The IT agent performs it. It raises a continuity plan request."
export const e8_3_7_6: Element = {
  id: "8.3.7.6", level: 4, parent: E8_3_7,
  pcf_id: 20755,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.53), content: proposed("rehearse", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ContinuityTemplate, { of: ContinuityPlan, words: "the daily work that depends on IT" }, {
    vital: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    threats: proposed({ record: Connection }, TEMPLATE_DRAFT),
    time: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    way: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    declared_by: proposed({ none: "no record names who may say that an IT recovery has begun" }, TEMPLATE_DRAFT),
    tested: proposed({ request: ContinuityPlanRequest, raised_by: E8_3_7_6 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ContinuityPlanRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ContinuityPlan, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
