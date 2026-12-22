// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E8_6, E8_6_5, E8_6_5_1, E8_6_5_2, E8_7_5_10 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CapabilityTemplate, ChangeTemplate, CommunicationTemplate, IssueTemplate, PlanTemplate, ProgramTemplate, RequestTemplate, TrainingTemplate } from "../../metamodel/head-nouns.ts";
import { ChangeRequest } from "../../../records/types/change-request.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { Incident } from "../../../records/types/incident.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { ServiceRequest } from "../../../records/types/service-request.record.ts";
import { Service } from "../../../records/types/service.record.ts";
import { SoftwareRelease } from "../../../records/types/software-release.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { TrainingPlan } from "../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../records/types/training-record.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ChangeAdoptionComputation = owed("change-adoption", "computation", "a computation with no module yet");
const SupportDemandComputation = owed("support-demand", "computation", "a computation with no module yet");
const DeploymentStandardsDecision = owed("deployment-standards", "decision", "a decision kind with no module yet", "deployment standards");
const CommunicationsRequest = owed("communications", "request", "a request kind with no module yet", "communications");
const TrainingRequest = owed("training", "request", "a request kind with no module yet", "training");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const ReleaseVerified = owed("release-verified", "trigger", "an event with no module yet", "a release is verified");

// APQC PCF 8.0, element 20858, name: "Perform service and solution rollout"
// APQC PCF 8.0, element 20858, definition: "Strategizing and executing changes in IT solutions and services. Create a plan for deploying the changes. Communicate with stakeholders about the changes. Administer and implement the changes. Train the resources who will be affected by these changes. Install changes and verify their effect."
// Ours, printed from the slots below, name: "Run the program for bringing people over to a changed IT service"
// Ours, printed from the slots below, definition: "Run the program for bringing people over to a changed IT service, so that the separate work on bringing people over to a changed IT service adds up to one lasting benefit. The benefit it serves is stated by the change request record. The work it holds together is stated by the software release record, a training request that activity 8.6.5.1 raises and a communications request that activity 8.6.5.2 raises. Who takes part is stated by the change request record. The rules it runs by are stated by the deployment standards decision. The money it may use is stated by nothing, because no budget is kept for a single rollout. Whether the benefit comes is seen from the support case record and the service request record. It is changed or ended only by the delegation record. It starts when a release is verified. It reads the change request, support policy, support case, team plan and service request records. The IT agent performs it. It writes the software release record. It raises a communications request and a training request."
export const e8_6_5: Element = {
  id: "8.6.5", level: 3, parent: E8_6,
  pcf_id: 20858,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProgramTemplate, { of: SoftwareRelease, words: "bringing people over to a changed IT service" }, {
    benefit: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    work: proposed([{ record: SoftwareRelease }, { request: TrainingRequest, raised_by: E8_6_5_1 }, { request: CommunicationsRequest, raised_by: E8_6_5_2 }], TEMPLATE_DRAFT),
    members: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    rules: proposed({ decision: DeploymentStandardsDecision }, TEMPLATE_DRAFT),
    cost: proposed({ none: "no budget is kept for a single rollout" }, TEMPLATE_DRAFT),
    progress: proposed([{ record: SupportCase }, { record: ServiceRequest }], TEMPLATE_DRAFT),
    ends: proposed({ record: Delegation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SoftwareRelease, type: "stored", place: "inside" },
    { record: CommunicationsRequest, type: "stored", place: "inside" },
    { record: TrainingRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: ServiceRequest, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: ReleaseVerified }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20859, name: "Conduct IT training"
// APQC PCF 8.0, element 20859, definition: "Preparing users for changes in IT solutions. Conduct training sessions and engagement activities to familiarize users with the new changes. Implementing the programs for training IT employees."
// Ours, printed from the slots below, name: "Give the training in IT that has just changed"
// Ours, printed from the slots below, definition: "Give the training in IT that has just changed, so that people can do what IT that has just changed asks of them, and not only recall it. What people cannot do yet is stated by the change request record. Who is trained is stated by the team plan record and the change request record. What they learn is stated by a training request that activity 8.6.5.1 raises. When it happens, and who gives it, is stated by the training plan record. That they can do it now is shown by the training record. It starts when a release is verified. It reads the change request and team plan records. The IT agent performs it. It raises a training request."
export const e8_6_5_1: Element = {
  id: "8.6.5.1", level: 4, parent: E8_6_5,
  pcf_id: 20859,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.56), content: proposed("give", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TrainingTemplate, { of: ChangeRequest, words: "IT that has just changed" }, {
    gap: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    who: proposed([{ record: TeamPlan }, { record: ChangeRequest }], TEMPLATE_DRAFT),
    content: proposed({ request: TrainingRequest, raised_by: E8_6_5_1 }, TEMPLATE_DRAFT),
    when: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    worked: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to familiarize users with the new changes", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20860, name: "Prepare and distribute service/solution communications"
// APQC PCF 8.0, element 20860, definition: "Coordinating communications regarding the changes in IT services and solutions with employees in the organization."
// Ours, printed from the slots below, name: "Send the communication about an IT change that is now in use"
// Ours, printed from the slots below, definition: "Send the communication about an IT change that is now in use, so that the people an IT change that is now in use matters to know what they need to know, in time to use it. Whom it is for is stated by the change request record and the team plan record. What it says is stated by a communications request that activity 8.6.5.2 raises. In whose name it is sent is stated by nothing, because no record says in whose name word of an IT change goes out. Where and when it reaches them is stated by the publication policy record. What it changed is seen from the support case record and the service request record. It goes out only once approved by the publication policy record. It starts when a release is verified. It reads the change request, software release and team plan records. The IT agent performs it. It raises a communications request."
export const e8_6_5_2: Element = {
  id: "8.6.5.2", level: 4, parent: E8_6_5,
  pcf_id: 20860,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: SoftwareRelease, words: "an IT change that is now in use" }, {
    audience: proposed([{ record: ChangeRequest }, { record: TeamPlan }], TEMPLATE_DRAFT),
    message: proposed({ request: CommunicationsRequest, raised_by: E8_6_5_2 }, TEMPLATE_DRAFT),
    sender: proposed({ none: "no record says in whose name word of an IT change goes out" }, TEMPLATE_DRAFT),
    channel: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    effect: proposed([{ record: SupportCase }, { record: ServiceRequest }], TEMPLATE_DRAFT),
    approved_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CommunicationsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20861, name: "Support organizational changes"
// APQC PCF 8.0, element 20861, definition: "Creating a strategy for providing support for organizational changes. Providing support to users of IT services and solutions."
// Ours, printed from the slots below, name: "Support each change to the way a team works around new IT"
// Ours, printed from the slots below, definition: "Support each change to the way a team works around new IT, so that the way a team works around new IT is altered on purpose, and what depended on the old way still works. What is altered is stated by the process record and the team plan record. Why it is made is stated by the change request record. Whom and what it touches is stated by the team plan record. What could go wrong is stated by nothing, because a change request judges what could go wrong with the IT and not with how people work. How it is undone is stated by nothing, because a change request says how the IT is undone and not how the old way of working is brought back. It is approved only by the decision rights record. That it took hold is shown by change adoption, which activity 13.4.3.4 computes. It starts when a release is verified. It reads the change request and team plan records. The IT agent performs it."
export const e8_6_5_3: Element = {
  id: "8.6.5.3", level: 4, parent: E8_6_5,
  pcf_id: 20861,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("support", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ChangeTemplate, { of: TeamPlan, words: "the way a team works around new IT" }, {
    from_to: proposed([{ record: Process }, { record: TeamPlan }], TEMPLATE_DRAFT),
    reason: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    touches: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    risk: proposed({ none: "a change request judges what could go wrong with the IT and not with how people work" }, TEMPLATE_DRAFT),
    back: proposed({ none: "a change request says how the IT is undone and not how the old way of working is brought back" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ computed: ChangeAdoptionComputation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: hole("the design says requests to Human capital for organizational changes, and the process lists only the training and communications requests"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20862, name: "Execute rollout plans"
// APQC PCF 8.0, element 20862, definition: "Executing a plan for introducing the IT services and solutions to the organization's end user base."
// Ours, printed from the slots below, name: "Carry out the plan for opening a release to one group of users after another"
// Ours, printed from the slots below, definition: "Carry out the plan for opening a release to one group of users after another, so that those who work on opening a release to one group of users after another reach one result by a date, and each knows their part. The result it is meant to reach is stated by the change request record. The work that gets there is stated by the change request record. Who does each part is stated by the team plan record and the change request record. By when each part is done is stated by the change request record. The money and hours it may use are stated by nothing, because no budget is kept for a single rollout. What it takes for granted is stated by the change request record. Whether it is on course is seen from the software release record. It is approved only by the delegation record. It starts when a release is verified. It reads the change request and software release records. The IT agent performs it. It writes the software release record."
export const e8_6_5_4: Element = {
  id: "8.6.5.4", level: 4, parent: E8_6_5,
  pcf_id: 20862,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.54), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: SoftwareRelease, words: "opening a release to one group of users after another" }, {
    result: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    work: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    who: proposed([{ record: TeamPlan }, { record: ChangeRequest }], TEMPLATE_DRAFT),
    dates: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    cost: proposed({ none: "no budget is kept for a single rollout" }, TEMPLATE_DRAFT),
    assumptions: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    progress: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: Delegation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SoftwareRelease, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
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

// APQC PCF 8.0, element 20863, name: "Provide rollout support"
// APQC PCF 8.0, element 20863, definition: "Establishing services for providing support to users of IT services and solutions for rollout. Define the plethora of services by which the organization assists users of technology products."
// Ours, printed from the slots below, name: "Answer each request for help during a rollout"
// Ours, printed from the slots below, definition: "Answer each request for help during a rollout, so that whoever asks for help during a rollout gets a fair answer in time. Who asks is stated by the service request record. What is asked is stated by the service request record. What entitles them to it is stated by the support policy record. Who may answer it is stated by the service record. By when it is answered is stated by the support policy record. The answer, and why, is stated by the service request record and the software release record. It starts when a release is verified. It reads the software release, service request and support policy records. The IT agent performs it. It writes the software release record."
export const e8_6_5_5: Element = {
  id: "8.6.5.5", level: 4, parent: E8_6_5,
  pcf_id: 20863,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("answer", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: ServiceRequest, words: "help during a rollout" }, {
    asker: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
    asked: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
    entitled: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: Service }, TEMPLATE_DRAFT),
    due: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    answer: proposed([{ record: ServiceRequest }, { record: SoftwareRelease }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SoftwareRelease, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SoftwareRelease, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: SupportPolicy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20864, name: "Manage rollout support capabilities"
// APQC PCF 8.0, element 20864, definition: "Managing the necessary skills and competencies required to efficiently provide IT resolution for rollout through the support structure. Identify the gaps and needs in support structure."
// Ours, printed from the slots below, name: "Keep up the capability for helping people through a rollout"
// Ours, printed from the slots below, definition: "Keep up the capability for helping people through a rollout, so that the business can do what helping people through a rollout asks of it when it is needed. What it lets the business do is stated by the support policy record. How well it can do it today is stated by support demand, which activity 8.7.5.10 computes. How well it needs to is stated by the support policy record. It rests on the team plan record and the support policy record. What the shortfall costs is stated by nothing, because no record puts a cost on late help during a rollout. Who answers for it is stated by the team plan record. It starts when a release is verified. It reads the support policy and team plan records. The IT agent performs it. It writes the software release record."
export const e8_6_5_6: Element = {
  id: "8.6.5.6", level: 4, parent: E8_6_5,
  pcf_id: 20864,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CapabilityTemplate, { of: SupportPolicy, words: "helping people through a rollout" }, {
    does: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    level: proposed({ computed: SupportDemandComputation, from: E8_7_5_10 }, TEMPLATE_DRAFT),
    needed: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    rests_on: proposed([{ record: TeamPlan }, { record: SupportPolicy }], TEMPLATE_DRAFT),
    shortfall: proposed({ none: "no record puts a cost on late help during a rollout" }, TEMPLATE_DRAFT),
    owner: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SoftwareRelease, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportPolicy, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20865, name: "Monitor and record rollout issues"
// APQC PCF 8.0, element 20865, definition: "Track and record any issues being faced due to rollout. Define methodology of assessment for measuring and monitoring issues."
// Ours, printed from the slots below, name: "Track and record each issue with a rollout"
// Ours, printed from the slots below, definition: "Track and record each issue with a rollout, so that what has gone wrong with a rollout is put right, and does not come back. What went wrong is stated by the support case record, the service request record and the software release record. Whom it harms, and how badly, is stated by the support case record. Why it happened is stated by the support case record and the incident record. What puts it right is stated by the support case record and the service request record. Who answers for it is stated by the service record. That it is over is shown by the support case record and the service request record. It starts when a release is verified. It reads the software release, support case and service request records. The IT agent performs it. It writes the software release record."
export const e8_6_5_7: Element = {
  id: "8.6.5.7", level: 4, parent: E8_6_5,
  pcf_id: 20865,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.47), content: proposed("track and record", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: SoftwareRelease, words: "a rollout" }, {
    what: proposed([{ record: SupportCase }, { record: ServiceRequest }, { record: SoftwareRelease }], TEMPLATE_DRAFT),
    harmed: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    cause: proposed([{ record: SupportCase }, { record: Incident }], TEMPLATE_DRAFT),
    fix: proposed([{ record: SupportCase }, { record: ServiceRequest }], TEMPLATE_DRAFT),
    owner: proposed({ record: Service }, TEMPLATE_DRAFT),
    closed_when: proposed([{ record: SupportCase }, { record: ServiceRequest }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SoftwareRelease, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SoftwareRelease, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: ServiceRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
