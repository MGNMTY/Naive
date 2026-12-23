// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E8_6, E8_6_2, E8_6_2_5 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CommunicationTemplate, PlanTemplate, ProcessTemplate, RequirementTemplate, RiskTemplate, ScheduleTemplate, TrainingTemplate } from "../../metamodel/head-nouns.ts";
import { ChangeRequest } from "../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Service } from "../../../records/types/service.record.ts";
import { SoftwareRelease } from "../../../records/types/software-release.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { TrainingPlan } from "../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../records/types/training-record.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const DeploymentStandardsDecision = owed("deployment-standards", "decision", "a decision kind with no module yet", "deployment standards");
const ImplementationCommunicationsDocument = owed("implementation-communications", "document-kind", "a document kind with no module yet", "implementation communications");
const TrainingRequest = owed("training", "request", "a request kind with no module yet", "training");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const ChangeRaised = owed("change-raised", "trigger", "an event with no module yet", "a change is raised");

// APQC PCF 8.0, element 20832, name: "Plan service and solution implementation"
// APQC PCF 8.0, element 20832, definition: "Strategizing and executing changes in IT solutions and services. Create a plan for deploying the changes. Communicate with stakeholders about the changes. Administer and implement the changes. Train the resources who will be affected by these changes. Install changes and verify their effect."
// Ours, printed from the slots below, name: "Make the plan for putting one IT change into use"
// Ours, printed from the slots below, definition: "Make the plan for putting one IT change into use, so that those who work on putting one IT change into use reach one result by a date, and each knows their part. The result it is meant to reach is stated by the change request record. The work that gets there is stated by the change request record. Who does each part is stated by the team plan record. By when each part is done is stated by the change request record. The money and hours it may use are stated by nothing, because a change request holds a window and no money or hours. What it takes for granted is stated by the configuration item record. Whether it is on course is seen from the change request record. It is approved only by the delegation record. It starts when a change is raised. It reads the product, team plan, configuration item and service records. The IT agent performs it. It writes the change request record. It raises a training request. It compiles implementation communications."
export const e8_6_2: Element = {
  id: "8.6.2", level: 3, parent: E8_6,
  pcf_id: 20832,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: ChangeRequest, words: "putting one IT change into use" }, {
    result: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    work: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    who: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    cost: proposed({ none: "a change request holds a window and no money or hours" }, TEMPLATE_DRAFT),
    assumptions: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    progress: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: Delegation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ChangeRequest, type: "stored", place: "inside" },
    { record: TrainingRequest, type: "stored", place: "inside" },
    { record: ImplementationCommunicationsDocument, type: "compiled", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Service, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: ChangeRaised }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20833, name: "Assess IT deployment risk"
// APQC PCF 8.0, element 20833, definition: "Accessing threats and potential failures related to the deployment of IT services/solutions."
// Ours, printed from the slots below, name: "Assess each risk to the work of putting an IT change into use"
// Ours, printed from the slots below, definition: "Assess each risk to the work of putting an IT change into use, so that what could harm the work of putting an IT change into use is answered before it happens. What could happen is stated by the change request record. What would cause it is stated by the configuration item record. Its likelihood is stated by nothing, because a change request gives one risk level and does not say how likely each thing is. What it would do is stated by the service record and the configuration item record. What is done about it is stated by the change request record. Who answers for it is stated by the service record. When it is looked at again is stated by nothing, because a change request has no date for looking at its risk again. It starts when a change is raised. It reads the change request, configuration item and service records. The IT agent performs it. It writes the change request record."
export const e8_6_2_1: Element = {
  id: "8.6.2.1", level: 4, parent: E8_6_2,
  pcf_id: 20833,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RiskTemplate, { of: ChangeRequest, words: "the work of putting an IT change into use" }, {
    event: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    source: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    likelihood: proposed({ none: "a change request gives one risk level and does not say how likely each thing is" }, TEMPLATE_DRAFT),
    effect: proposed([{ record: Service }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    answer: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    owner: proposed({ record: Service }, TEMPLATE_DRAFT),
    review: proposed({ none: "a change request has no date for looking at its risk again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Service, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20834, name: "Define implementation schedule and roll-out sequence"
// APQC PCF 8.0, element 20834, definition: "Defining the schedule for implementation of change. Plan and carry out a process or procedure to implement the predefined changes."
// Ours, printed from the slots below, name: "Set the schedule for taking one IT change to each group of users in turn"
// Ours, printed from the slots below, definition: "Set the schedule for taking one IT change to each group of users in turn, so that everyone and everything taking one IT change to each group of users in turn needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the change request record. When each item starts and ends is stated by the change request record. Who and what each item needs is stated by the team plan record. What must come before what is stated by the change request record. What gives way when two collide is stated by nothing, because no record says which IT change waits when two want the same hours. An item is moved only by the delegation record. It starts when a change is raised. It reads the change request, service and team plan records. The IT agent performs it. It writes the change request record."
export const e8_6_2_2: Element = {
  id: "8.6.2.2", level: 4, parent: E8_6_2,
  pcf_id: 20834,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: ChangeRequest, words: "taking one IT change to each group of users in turn" }, {
    items: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    times: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    uses: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    order: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    clash: proposed({ none: "no record says which IT change waits when two want the same hours" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: Delegation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: Service, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20835, name: "Determine implementation requirements"
// APQC PCF 8.0, element 20835, definition: "Determine requirements for implementation of IT deployment. Carry out a pre- implementation audit to assess the impact and use case. Gauge the possible vulnerabilities and impact the business operations during and after the implementation."
// Ours, printed from the slots below, name: "Determine each requirement of one planned IT change"
// Ours, printed from the slots below, definition: "Determine each requirement of one planned IT change, so that whoever makes one planned IT change, and whoever checks it, mean the same thing by done. What must hold is stated by the change request record. Where it comes from is stated by the product record and the service record. What must meet it is stated by the configuration item record. By when it must hold is stated by the change request record. That it holds is shown by the software release record. It is changed or dropped only by the delegation record. It starts when a change is raised. It reads the change request, product, configuration item and service records. The IT agent performs it. It writes the change request record."
export const e8_6_2_3: Element = {
  id: "8.6.2.3", level: 4, parent: E8_6_2,
  pcf_id: 20835,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: ChangeRequest, words: "one planned IT change" }, {
    must_hold: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Product }, { record: Service }], TEMPLATE_DRAFT),
    met_by: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    due: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    check: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: Delegation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: Product, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Service, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to assess the impact and use case", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20836, name: "Plan and align user testing and resources"
// APQC PCF 8.0, element 20836, definition: "Plan methodologies and align resources for user testing of IT deployment."
// Ours, printed from the slots below, name: "Make the plan for testing a planned IT change with the people who will use it"
// Ours, printed from the slots below, definition: "Make the plan for testing a planned IT change with the people who will use it, so that those who work on testing a planned IT change with the people who will use it reach one result by a date, and each knows their part. The result it is meant to reach is stated by the change request record. The work that gets there is stated by the change request record. Who does each part is stated by the team plan record and the change request record. By when each part is done is stated by the change request record. The money and hours it may use are stated by nothing, because a change request holds a window and no money or hours. What it takes for granted is stated by nothing, because no field of a change request says what its test relies on. Whether it is on course is seen from the software release record. It is approved only by the delegation record. It starts when a change is raised. It reads the change request, product and team plan records. The IT agent performs it. It writes the change request record."
export const e8_6_2_4: Element = {
  id: "8.6.2.4", level: 4, parent: E8_6_2,
  pcf_id: 20836,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: ChangeRequest, words: "testing a planned IT change with the people who will use it" }, {
    result: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    work: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    who: proposed([{ record: TeamPlan }, { record: ChangeRequest }], TEMPLATE_DRAFT),
    dates: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    cost: proposed({ none: "a change request holds a window and no money or hours" }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no field of a change request says what its test relies on" }, TEMPLATE_DRAFT),
    progress: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: Delegation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: Product, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20837, name: "Develop IT training"
// APQC PCF 8.0, element 20837, definition: "Create and manage employee training programs by considering the need and availability of these programs. Manage all aspects related to the training programs."
// Ours, printed from the slots below, name: "Prepare the training in IT that is about to change"
// Ours, printed from the slots below, definition: "Prepare the training in IT that is about to change, so that people can do what IT that is about to change asks of them, and not only recall it. What people cannot do yet is stated by the change request record. Who is trained is stated by the team plan record and the change request record. What they learn is stated by a training request that activity 8.6.2.5 raises. When it happens, and who gives it, is stated by the training plan record. That they can do it now is shown by the training record. It starts when the change request record is written. It reads the change request and team plan records. The IT agent performs it. It raises a training request."
export const e8_6_2_5: Element = {
  id: "8.6.2.5", level: 4, parent: E8_6_2,
  pcf_id: 20837,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.64), content: proposed("prepare", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TrainingTemplate, { of: ChangeRequest, words: "IT that is about to change" }, {
    gap: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    who: proposed([{ record: TeamPlan }, { record: ChangeRequest }], TEMPLATE_DRAFT),
    content: proposed({ request: TrainingRequest, raised_by: E8_6_2_5 }, TEMPLATE_DRAFT),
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
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20838, name: "Create implementation communications"
// APQC PCF 8.0, element 20838, definition: "Coordinating change implementation in IT services and solutions communications with employees and stakeholders."
// Ours, printed from the slots below, name: "Write the communication about a planned IT change"
// Ours, printed from the slots below, definition: "Write the communication about a planned IT change, so that the people a planned IT change matters to know what they need to know, in time to use it. Whom it is for is stated by the change request record and the service record. What it says is stated by the implementation communications record. In whose name it is sent is stated by nothing, because no record says in whose name word of an IT change goes out. Where and when it reaches them is stated by the publication policy record. What it changed is seen from nothing, because no record shows whether people saw it before the change. It goes out only once approved by the publication policy record. It starts when the change request record is written. It reads the change request, product and service records. The IT agent performs it. It compiles implementation communications."
export const e8_6_2_6: Element = {
  id: "8.6.2.6", level: 4, parent: E8_6_2,
  pcf_id: 20838,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: ChangeRequest, words: "a planned IT change" }, {
    audience: proposed([{ record: ChangeRequest }, { record: Service }], TEMPLATE_DRAFT),
    message: proposed({ record: ImplementationCommunicationsDocument }, TEMPLATE_DRAFT),
    sender: proposed({ none: "no record says in whose name word of an IT change goes out" }, TEMPLATE_DRAFT),
    channel: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    effect: proposed({ none: "no record shows whether people saw it before the change" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ImplementationCommunicationsDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: Product, place: "inside" },
    { record: Service, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20839, name: "Manage IT roll-back procedures"
// APQC PCF 8.0, element 20839, definition: "Managing procedures to return to initial pre-deployment stage or previous state from current environment."
// Ours, printed from the slots below, name: "Write the process for undoing a planned IT change"
// Ours, printed from the slots below, definition: "Write the process for undoing a planned IT change, so that undoing a planned IT change comes out the same way each time, whoever does the work. What starts it is stated by the change request record. What it takes in is stated by the configuration item record. The steps are stated by the change request record. The rules it is held to are stated by the deployment standards decision. What comes out is stated by the configuration item record. Whether it goes right is seen from the software release record. Who answers for it is stated by the team plan record. It starts when a change is raised. It reads the change request and configuration item records. The IT agent performs it. It writes the change request record."
export const e8_6_2_7: Element = {
  id: "8.6.2.7", level: 4, parent: E8_6_2,
  pcf_id: 20839,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: ChangeRequest, words: "undoing a planned IT change" }, {
    start: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    uses: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    steps: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    rules: proposed({ decision: DeploymentStandardsDecision }, TEMPLATE_DRAFT),
    result: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    watched: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    owner: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
