// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E8_7, E8_7_3, E8_7_3_1, E8_7_6_2 } from "./handles.ts";
import { E5_3_2, E5_3_3, E5_4_2, E5_4_3 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ControlTemplate, PlanTemplate, ProcessTemplate, ResourceTemplate, ScheduleTemplate } from "../../metamodel/head-nouns.ts";
import { ChangeRequest } from "../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Incident } from "../../../records/types/incident.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { Service } from "../../../records/types/service.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const OperationsHealthComputation = owed("operations-health", "computation", "a computation with no module yet");
const OperationsPlanDecision = owed("operations-plan", "decision", "a decision kind with no module yet", "operations plan");
const ItServiceLevel = owed("it-service-level", "record-type", "the function views name it; its schema is not built");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const ServiceBecameActive = owed("service-became-active", "trigger", "an event with no module yet", "a service becomes active");

// APQC PCF 8.0, element 20880, name: "Plan and manage service delivery control"
// APQC PCF 8.0, element 20880, definition: "Determine and manage service delivery flow across different business functions. Understand the level of services needed by different stakeholders. Identify major service delivery touch points and criticality associated. Ensure timely communication with users."
// Ours, printed from the slots below, name: "Set and run the controls on IT service delivery"
// Ours, printed from the slots below, definition: "Set and run the controls on IT service delivery, so that a mistake or a fraud in IT service delivery is stopped, or seen soon after. The risk it holds down is stated by the configuration item record and the risk record. What it checks or limits is stated by the it service level record. It is performed by the team plan record. When it runs is stated by the operations plan decision. That it ran is shown by operations health, which activity 8.7.6.2 computes. What follows when it fails is stated by the incident record. It starts when a service becomes active. It reads the service, process, configuration item and it service level records. The IT agent performs it. It records the operations plan decision."
export const e8_7_3: Element = {
  id: "8.7.3", level: 3, parent: E8_7,
  pcf_id: 20880,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("set and run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: Service, words: "IT service delivery" }, {
    risk: proposed([{ record: ConfigurationItem }, { record: Risk }], TEMPLATE_DRAFT),
    check: proposed({ record: ItServiceLevel }, TEMPLATE_DRAFT),
    by: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    when: proposed({ decision: OperationsPlanDecision }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: OperationsHealthComputation, from: E8_7_6_2 }, TEMPLATE_DRAFT),
    failed: proposed({ record: Incident }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OperationsPlanDecision, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: Process, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: ItServiceLevel, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: ServiceBecameActive }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E5_4_3,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20881, name: "Plan operational activities for IT service delivery"
// APQC PCF 8.0, element 20881, definition: "Planning different delivery services for operational activities within the IT function. Use service delivery systems to manage the IT service delivery services."
// Ours, printed from the slots below, name: "Make the plan for the daily running of each IT service"
// Ours, printed from the slots below, definition: "Make the plan for the daily running of each IT service, so that those who work on the daily running of each IT service reach one result by a date, and each knows their part. The result it is meant to reach is stated by the it service level record. The work that gets there is stated by the operations plan decision. Who does each part is stated by the team plan record. By when each part is done is stated by the operations plan decision. The money and hours it may use are stated by nothing, because no money or hours are set aside for running one service. What it takes for granted is stated by the configuration item record. Whether it is on course is seen from operations health, which activity 8.7.6.2 computes. It is approved only by the decision rights record. It starts when a service becomes active. It reads the service, process, configuration item and it service level records. The founder performs it. It records the operations plan decision."
export const e8_7_3_1: Element = {
  id: "8.7.3.1", level: 4, parent: E8_7_3,
  pcf_id: 20881,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: Service, words: "the daily running of each IT service" }, {
    result: proposed({ record: ItServiceLevel }, TEMPLATE_DRAFT),
    work: proposed({ decision: OperationsPlanDecision }, TEMPLATE_DRAFT),
    who: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    dates: proposed({ decision: OperationsPlanDecision }, TEMPLATE_DRAFT),
    cost: proposed({ none: "no money or hours are set aside for running one service" }, TEMPLATE_DRAFT),
    assumptions: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    progress: proposed({ computed: OperationsHealthComputation, from: E8_7_6_2 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OperationsPlanDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: Process, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: ItServiceLevel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to manage the IT service delivery services", DEFINITION_CUE, 0.75, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20882, name: "Schedule service delivery resources"
// APQC PCF 8.0, element 20882, definition: "Scheduling resources to provide service delivery to IT users. Ensure design, development, deployment, and operations are aligned with the business objectives."
// Ours, printed from the slots below, name: "Set the schedule for the delivery of each IT service"
// Ours, printed from the slots below, definition: "Set the schedule for the delivery of each IT service, so that everyone and everything the delivery of each IT service needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the service record. When each item starts and ends is stated by the service record and the operations plan decision. Who and what each item needs is stated by the configuration item record and the team plan record. What must come before what is stated by the operations plan decision. What gives way when two collide is stated by the configuration item record. An item is moved only by the decision rights record. It starts when a service becomes active. It reads the service and it service level records. The IT agent performs it. It records the operations plan decision."
export const e8_7_3_1_1: Element = {
  id: "8.7.3.1.1", level: 5, parent: E8_7_3_1,
  pcf_id: 20882,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: Service, words: "the delivery of each IT service" }, {
    items: proposed({ record: Service }, TEMPLATE_DRAFT),
    times: proposed([{ record: Service }, { decision: OperationsPlanDecision }], TEMPLATE_DRAFT),
    uses: proposed([{ record: ConfigurationItem }, { record: TeamPlan }], TEMPLATE_DRAFT),
    order: proposed({ decision: OperationsPlanDecision }, TEMPLATE_DRAFT),
    clash: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OperationsPlanDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: ItServiceLevel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20883, name: "Maintain/optimize batch job schedule"
// APQC PCF 8.0, element 20883, definition: "Maintaining and scheduling batch jobs to run in the background at a certain date and time."
// Ours, printed from the slots below, name: "Keep up the schedule for each job that runs without a person"
// Ours, printed from the slots below, definition: "Keep up the schedule for each job that runs without a person, so that everyone and everything each job that runs without a person needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the process record. When each item starts and ends is stated by the operations plan decision. Who and what each item needs is stated by the configuration item record. What must come before what is stated by the configuration item record. What gives way when two collide is stated by the configuration item record. An item is moved only by the decision rights record. It starts when a service becomes active. It reads the process and configuration item records. The IT agent performs it. It records the operations plan decision."
export const e8_7_3_1_2: Element = {
  id: "8.7.3.1.2", level: 5, parent: E8_7_3_1,
  pcf_id: 20883,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: Process, words: "each job that runs without a person" }, {
    items: proposed({ record: Process }, TEMPLATE_DRAFT),
    times: proposed({ decision: OperationsPlanDecision }, TEMPLATE_DRAFT),
    uses: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    order: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    clash: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OperationsPlanDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20884, name: "Schedule change/release windows"
// APQC PCF 8.0, element 20884, definition: "Determine the timely change or release of IT services or support. Assign periodic release/change to IT systems or services."
// Ours, printed from the slots below, name: "Set the schedule for changing each IT service outside its busy hours"
// Ours, printed from the slots below, definition: "Set the schedule for changing each IT service outside its busy hours, so that everyone and everything changing each IT service outside its busy hours needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the change request record. When each item starts and ends is stated by the operations plan decision. Who and what each item needs is stated by the service record. What must come before what is stated by the operations plan decision. What gives way when two collide is stated by the it service level record. An item is moved only by the decision rights record. It starts when a service becomes active. It reads the service and it service level records. The IT agent performs it. It records the operations plan decision."
export const e8_7_3_1_3: Element = {
  id: "8.7.3.1.3", level: 5, parent: E8_7_3_1,
  pcf_id: 20884,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: ChangeRequest, words: "changing each IT service outside its busy hours" }, {
    items: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    times: proposed({ decision: OperationsPlanDecision }, TEMPLATE_DRAFT),
    uses: proposed({ record: Service }, TEMPLATE_DRAFT),
    order: proposed({ decision: OperationsPlanDecision }, TEMPLATE_DRAFT),
    clash: proposed({ record: ItServiceLevel }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OperationsPlanDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: ItServiceLevel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20885, name: "Schedule/optimize backup and archive activities"
// APQC PCF 8.0, element 20885, definition: "Schedule or optimize backup and archive activities for IT services and solutions. Use a backup system or application and archive operations data for future retrieval."
// Ours, printed from the slots below, name: "Set the schedule for backing up and archiving the business's data"
// Ours, printed from the slots below, definition: "Set the schedule for backing up and archiving the business's data, so that everyone and everything backing up and archiving the business's data needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the configuration item record. When each item starts and ends is stated by the operations plan decision. Who and what each item needs is stated by the configuration item record. What must come before what is stated by the operations plan decision. What gives way when two collide is stated by nothing, because no record says which backup waits when two want the same hours. An item is moved only by the decision rights record. It starts when a service becomes active. It reads the service and configuration item records. The IT agent performs it. It records the operations plan decision."
export const e8_7_3_1_4: Element = {
  id: "8.7.3.1.4", level: 5, parent: E8_7_3_1,
  pcf_id: 20885,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.58), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: ConfigurationItem, words: "backing up and archiving the business's data" }, {
    items: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    times: proposed({ decision: OperationsPlanDecision }, TEMPLATE_DRAFT),
    uses: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    order: proposed({ decision: OperationsPlanDecision }, TEMPLATE_DRAFT),
    clash: proposed({ none: "no record says which backup waits when two want the same hours" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OperationsPlanDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20886, name: "Balance operational workloads across available infrastructure components"
// APQC PCF 8.0, element 20886, definition: "Balancing workloads of all the processes and services that are provisioned to their internal or external clients, across available components of IT infrastructure. No component should be over or under utilized with the workflow of the IT operations."
// Ours, printed from the slots below, name: "Balance the resources for running every IT service at once"
// Ours, printed from the slots below, definition: "Balance the resources for running every IT service at once, so that the work of running every IT service at once is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by the service record. What is there is stated by the configuration item record. When it is needed is stated by the service record. Where it comes from is stated by the configuration item record and the supplier record. What it costs is stated by the spend register record. What happens when there is not enough is stated by the operations plan decision. It starts when a service becomes active. It reads the service and configuration item records. The IT agent performs it. It records the operations plan decision."
export const e8_7_3_1_5: Element = {
  id: "8.7.3.1.5", level: 5, parent: E8_7_3_1,
  pcf_id: 20886,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("balance", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ResourceTemplate, { of: ConfigurationItem, words: "running every IT service at once" }, {
    what: proposed({ record: Service }, TEMPLATE_DRAFT),
    have: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    when: proposed({ record: Service }, TEMPLATE_DRAFT),
    from: proposed([{ record: ConfigurationItem }, { record: Supplier }], TEMPLATE_DRAFT),
    cost: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    short: proposed({ decision: OperationsPlanDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OperationsPlanDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20887, name: "Determine specific problem support procedures"
// APQC PCF 8.0, element 20887, definition: "Determining process and procedure to provide support for specific IT service problems."
// Ours, printed from the slots below, name: "Write the process for fixing one known kind of IT problem"
// Ours, printed from the slots below, definition: "Write the process for fixing one known kind of IT problem, so that fixing one known kind of IT problem comes out the same way each time, whoever does the work. What starts it is stated by the incident record. What it takes in is stated by the service record and the configuration item record. The steps are stated by the operations plan decision and the process record. The rules it is held to are stated by the it service level record. What comes out is stated by the incident record. Whether it goes right is seen from the incident record. Who answers for it is stated by the service record. It starts when a service becomes active. It reads the service and process records. The IT agent performs it. It records the operations plan decision."
export const e8_7_3_1_6: Element = {
  id: "8.7.3.1.6", level: 5, parent: E8_7_3_1,
  pcf_id: 20887,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.64), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Incident, words: "fixing one known kind of IT problem" }, {
    start: proposed({ record: Incident }, TEMPLATE_DRAFT),
    uses: proposed([{ record: Service }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    steps: proposed([{ decision: OperationsPlanDecision }, { record: Process }], TEMPLATE_DRAFT),
    rules: proposed({ record: ItServiceLevel }, TEMPLATE_DRAFT),
    result: proposed({ record: Incident }, TEMPLATE_DRAFT),
    watched: proposed({ record: Incident }, TEMPLATE_DRAFT),
    owner: proposed({ record: Service }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OperationsPlanDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: Process, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to provide support for specific IT service problems", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
