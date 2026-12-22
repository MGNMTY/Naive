// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E8_3_3_2, E8_7, E8_7_4_3, E8_7_4_4, E8_7_6, E8_7_6_1, E8_7_6_2, E8_7_6_3, E8_7_6_4, E8_7_6_7 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ContinuityTemplate, ControlTemplate, IssueTemplate, PerformanceTemplate, ProcessTemplate, RequestTemplate, ResourceTemplate } from "../../metamodel/head-nouns.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { ContinuityPlan } from "../../../records/types/continuity-plan.record.ts";
import { Exercise } from "../../../records/types/exercise.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Incident } from "../../../records/types/incident.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { Postmortem } from "../../../records/types/postmortem.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { ServiceRequest } from "../../../records/types/service-request.record.ts";
import { Service } from "../../../records/types/service.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const InfrastructureCapacityComputation = owed("infrastructure-capacity", "computation", "a computation with no module yet");
const ItThreatAssessmentComputation = owed("it-threat-assessment", "computation", "a computation with no module yet");
const OperationsHealthComputation = owed("operations-health", "computation", "a computation with no module yet");
const OperationsPlanDecision = owed("operations-plan", "decision", "a decision kind with no module yet", "operations plan");
const ItServiceLevel = owed("it-service-level", "record-type", "the function views name it; its schema is not built");
const OperationsHealth = owed("operations-health", "record-type", "a derived record type with no module yet");
const ChangeAsked = owed("change", "request", "a request kind with no module yet", "change");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const CheckFailed = owed("check-failed", "trigger", "an event with no module yet", "a check fails");
const ExportRequested = owed("export-requested", "trigger", "a request with no module yet", "someone asks for an export");
const JobMissed = owed("job-missed", "trigger", "an event with no module yet", "a job misses");
const ProbeFailed = owed("probe-failed", "trigger", "an event with no module yet", "a probe fails");

// APQC PCF 8.0, element 20905, name: "Develop and manage service delivery operations"
// APQC PCF 8.0, element 20905, definition: "Developing and managing different delivery services using service delivery systems for operational activities within the IT function in order to achieve organizations goal."
// Ours, printed from the slots below, name: "Develop and run the process for keeping IT services running day to day"
// Ours, printed from the slots below, definition: "Develop and run the process for keeping IT services running day to day, so that keeping IT services running day to day comes out the same way each time, whoever does the work. What starts it is stated by the service record and the operations plan decision. What it takes in is stated by the configuration item record, the connection record and the fixed asset record. The steps are stated by the operations plan decision. The rules it is held to are stated by the it service level record and the continuity plan record. What comes out is stated by the incident record and operations health, which activity 8.7.6.1 computes. Whether it goes right is seen from operations health, which activity 8.7.6.4 computes. Who answers for it is stated by the service record. It starts when a probe fails, a check fails or a job misses. It reads the connection, configuration item, service, continuity plan, fixed asset and postmortem records. The IT agent performs it. It writes the incident record. It computes operations health."
export const e8_7_6: Element = {
  id: "8.7.6", level: 3, parent: E8_7,
  pcf_id: 20905,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("develop and run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Service, words: "keeping IT services running day to day" }, {
    start: proposed([{ record: Service }, { decision: OperationsPlanDecision }], TEMPLATE_DRAFT),
    uses: proposed([{ record: ConfigurationItem }, { record: Connection }, { record: FixedAsset }], TEMPLATE_DRAFT),
    steps: proposed({ decision: OperationsPlanDecision }, TEMPLATE_DRAFT),
    rules: proposed([{ record: ItServiceLevel }, { record: ContinuityPlan }], TEMPLATE_DRAFT),
    result: proposed([{ record: Incident }, { computed: OperationsHealthComputation, from: E8_7_6_1 }], TEMPLATE_DRAFT),
    watched: proposed({ computed: OperationsHealthComputation, from: E8_7_6_4 }, TEMPLATE_DRAFT),
    owner: proposed({ record: Service }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Incident, type: "stored", place: "inside" },
    { record: OperationsHealth, type: "computed", place: "inside", by: OperationsHealthComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Service, place: "inside" },
    { record: ContinuityPlan, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Postmortem, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ProbeFailed },
    { kind: "event", ref: CheckFailed },
    { kind: "event", ref: JobMissed },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20906, name: "Operate and monitor online systems"
// APQC PCF 8.0, element 20906, definition: "Operating and defining methodology of assessment for measuring and monitoring performance of online systems against its expected result."
// Ours, printed from the slots below, name: "Run and watch the performance of each online system"
// Ours, printed from the slots below, definition: "Run and watch the performance of each online system, so that where each online system falls short is seen while there is still time to act. What was expected is stated by the it service level record. What happened is stated by the connection record. How far apart the two are is operations health, which activity 8.7.6.1 computes. Why they differ is stated by the incident record. What is done about it is stated by the incident record. It starts when a probe fails, a check fails or a job misses. It reads the connection and service records. The IT agent performs it. It computes operations health."
export const e8_7_6_1: Element = {
  id: "8.7.6.1", level: 4, parent: E8_7_6,
  pcf_id: 20906,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.59), content: proposed("run and watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: Connection, words: "each online system" }, {
    expected: proposed({ record: ItServiceLevel }, TEMPLATE_DRAFT),
    happened: proposed({ record: Connection }, TEMPLATE_DRAFT),
    gap: proposed({ computed: OperationsHealthComputation, from: E8_7_6_1 }, TEMPLATE_DRAFT),
    causes: proposed({ record: Incident }, TEMPLATE_DRAFT),
    answer: proposed({ record: Incident }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OperationsHealth, type: "computed", place: "inside", by: OperationsHealthComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: Service, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20907, name: "Run and monitor batch job schedule"
// APQC PCF 8.0, element 20907, definition: "Operate and monitor the application of scheduling batch jobs to be run in the background at a certain date and time."
// Ours, printed from the slots below, name: "Run and watch the performance of each job that runs without a person"
// Ours, printed from the slots below, definition: "Run and watch the performance of each job that runs without a person, so that where each job that runs without a person falls short is seen while there is still time to act. What was expected is stated by the operations plan decision. What happened is stated by nothing, because no record keeps each run of a job. How far apart the two are is operations health, which activity 8.7.6.2 computes. Why they differ is stated by the incident record. What is done about it is stated by the incident record. It starts when a probe fails, a check fails or a job misses. It reads the service record. The IT agent performs it. It computes operations health."
export const e8_7_6_2: Element = {
  id: "8.7.6.2", level: 4, parent: E8_7_6,
  pcf_id: 20907,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("run and watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: Process, words: "each job that runs without a person" }, {
    expected: proposed({ decision: OperationsPlanDecision }, TEMPLATE_DRAFT),
    happened: proposed({ none: "no record keeps each run of a job" }, TEMPLATE_DRAFT),
    gap: proposed({ computed: OperationsHealthComputation, from: E8_7_6_2 }, TEMPLATE_DRAFT),
    causes: proposed({ record: Incident }, TEMPLATE_DRAFT),
    answer: proposed({ record: Incident }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OperationsHealth, type: "computed", place: "inside", by: OperationsHealthComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Service, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20908, name: "Manage service delivery workloads"
// APQC PCF 8.0, element 20908, definition: "Analyze and manage workload needs in relation to service delivery. Plan resources and mechanism around those workload needs so that services could be delivered smoothly."
// Ours, printed from the slots below, name: "Manage the resources for getting through each day's IT work"
// Ours, printed from the slots below, definition: "Manage the resources for getting through each day's IT work, so that the work of getting through each day's IT work is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by operations health, which activity 8.7.6.3 computes. What is there is stated by the configuration item record. When it is needed is stated by the service record. Where it comes from is stated by the configuration item record and the supplier record. What it costs is stated by the spend register record. What happens when there is not enough is stated by the incident record. It starts when a probe fails, a check fails or a job misses. It reads the service and configuration item records. The IT agent performs it. It computes operations health."
export const e8_7_6_3: Element = {
  id: "8.7.6.3", level: 4, parent: E8_7_6,
  pcf_id: 20908,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ResourceTemplate, { of: Service, words: "getting through each day's IT work" }, {
    what: proposed({ computed: OperationsHealthComputation, from: E8_7_6_3 }, TEMPLATE_DRAFT),
    have: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    when: proposed({ record: Service }, TEMPLATE_DRAFT),
    from: proposed([{ record: ConfigurationItem }, { record: Supplier }], TEMPLATE_DRAFT),
    cost: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    short: proposed({ record: Incident }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OperationsHealth, type: "computed", place: "inside", by: OperationsHealthComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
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

// APQC PCF 8.0, element 20909, name: "Manage infrastructure performance and capacity"
// APQC PCF 8.0, element 20909, definition: "Managing the performance and capacity of infrastructure by using key performance indicators to routinely track the performance and capacity levels. Review performance. Evaluate the efficiency and effectiveness of the infrastructure."
// Ours, printed from the slots below, name: "Track the performance of the IT infrastructure under load"
// Ours, printed from the slots below, definition: "Track the performance of the IT infrastructure under load, so that where the IT infrastructure under load falls short is seen while there is still time to act. What was expected is stated by infrastructure capacity, which activity 8.7.4.3 computes. What happened is stated by the metric reading record. How far apart the two are is operations health, which activity 8.7.6.4 computes. Why they differ is stated by the incident record. What is done about it is stated by a change request that activity 8.7.4.4 raises. It starts when a probe fails, a check fails or a job misses. It reads the configuration item and fixed asset records. The IT agent performs it. It computes operations health."
export const e8_7_6_4: Element = {
  id: "8.7.6.4", level: 4, parent: E8_7_6,
  pcf_id: 20909,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("track", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: ConfigurationItem, words: "the IT infrastructure under load" }, {
    expected: proposed({ computed: InfrastructureCapacityComputation, from: E8_7_4_3 }, TEMPLATE_DRAFT),
    happened: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    gap: proposed({ computed: OperationsHealthComputation, from: E8_7_6_4 }, TEMPLATE_DRAFT),
    causes: proposed({ record: Incident }, TEMPLATE_DRAFT),
    answer: proposed({ request: ChangeAsked, raised_by: E8_7_4_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OperationsHealth, type: "computed", place: "inside", by: OperationsHealthComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConfigurationItem, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20910, name: "Respond to unplanned operational issues"
// APQC PCF 8.0, element 20910, definition: "Addressing to an issue in operational activities within the IT function, that occur outside of normal routine or preventative maintenance."
// Ours, printed from the slots below, name: "Respond to each issue with a running IT service"
// Ours, printed from the slots below, definition: "Respond to each issue with a running IT service, so that what has gone wrong with a running IT service is put right, and does not come back. What went wrong is stated by the incident record. Whom it harms, and how badly, is stated by the incident record. Why it happened is stated by the incident record and the postmortem record. What puts it right is stated by the incident record. Who answers for it is stated by the service record. That it is over is shown by the incident record. It starts when the operations health record is written. It reads the operations health, connection, service and postmortem records. The IT agent performs it. It writes the incident record."
export const e8_7_6_5: Element = {
  id: "8.7.6.5", level: 4, parent: E8_7_6,
  pcf_id: 20910,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("respond to", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: Incident, words: "a running IT service" }, {
    what: proposed({ record: Incident }, TEMPLATE_DRAFT),
    harmed: proposed({ record: Incident }, TEMPLATE_DRAFT),
    cause: proposed([{ record: Incident }, { record: Postmortem }], TEMPLATE_DRAFT),
    fix: proposed({ record: Incident }, TEMPLATE_DRAFT),
    owner: proposed({ record: Service }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: Incident }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Incident, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: OperationsHealth, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Service, place: "inside" },
    { record: Postmortem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20911, name: "Produce and distribute output media"
// APQC PCF 8.0, element 20911, definition: "Identify and introduce resources to display output in a viewable form to key decision makers and evaluators."
// Ours, printed from the slots below, name: "Answer each request for a copy of what an IT system holds"
// Ours, printed from the slots below, definition: "Answer each request for a copy of what an IT system holds, so that whoever asks for a copy of what an IT system holds gets a fair answer in time. Who asks is stated by the service request record. What is asked is stated by the service request record. What entitles them to it is stated by the permission record. Who may answer it is stated by the service record. By when it is answered is stated by the service request record. The answer, and why, is stated by the service request record. It starts when someone asks for an export. The IT agent performs it."
export const e8_7_6_6: Element = {
  id: "8.7.6.6", level: 4, parent: E8_7_6,
  pcf_id: 20911,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("answer", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: ServiceRequest, words: "a copy of what an IT system holds" }, {
    asker: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
    asked: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
    entitled: proposed({ record: Permission }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: Service }, TEMPLATE_DRAFT),
    due: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
    answer: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: hole("the design says exports produced on request, and the process lists only incidents and operations health"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("the design does not say what an export is made from"),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "request", ref: ExportRequested }], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to display output in a viewable form to key decision makers and evaluators", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20912, name: "Monitor IT infrastructure security"
// APQC PCF 8.0, element 20912, definition: "Identifying, examining, and recognizing any flaw or breach in security of IT infrastructure. Ensure that protocols and guidelines for individual IT components are being followed and there is no misuse of information and breach of individual or organizational privacy."
// Ours, printed from the slots below, name: "Watch the controls on the security of the IT infrastructure"
// Ours, printed from the slots below, definition: "Watch the controls on the security of the IT infrastructure, so that a mistake or a fraud in the security of the IT infrastructure is stopped, or seen soon after. The risk it holds down is stated by it threat assessment, which activity 8.3.3.2 computes. What it checks or limits is stated by the configuration item record and the connection record. It is performed by the team plan record. When it runs is stated by nothing, because no record says how often security is checked. That it ran is shown by operations health, which activity 8.7.6.7 computes. What follows when it fails is stated by the incident record. It starts when a probe fails, a check fails or a job misses. It reads the connection and configuration item records. The IT agent performs it. It computes operations health."
export const e8_7_6_7: Element = {
  id: "8.7.6.7", level: 4, parent: E8_7_6,
  pcf_id: 20912,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: ConfigurationItem, words: "the security of the IT infrastructure" }, {
    risk: proposed({ computed: ItThreatAssessmentComputation, from: E8_3_3_2 }, TEMPLATE_DRAFT),
    check: proposed([{ record: ConfigurationItem }, { record: Connection }], TEMPLATE_DRAFT),
    by: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    when: proposed({ none: "no record says how often security is checked" }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: OperationsHealthComputation, from: E8_7_6_7 }, TEMPLATE_DRAFT),
    failed: proposed({ record: Incident }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OperationsHealth, type: "computed", place: "inside", by: OperationsHealthComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20913, name: "Manage IT infrastructure/data recovery"
// APQC PCF 8.0, element 20913, definition: "Managing resources of IT infrastructure and their recovery capacity. Manage storage, computer hardware, software, and infrastructure resources that can be stored as inventory or provided by the organization as needed. Managing backup/recovery for IT services and solutions. Use a backup system or application."
// Ours, printed from the slots below, name: "Restore the continuity of the IT infrastructure with its data"
// Ours, printed from the slots below, definition: "Restore the continuity of the IT infrastructure with its data, so that the IT infrastructure with its data keeps going, or comes back in time, when something breaks. What must not stop is stated by the continuity plan record. What could stop it is stated by the continuity plan record and the incident record. How long it may stop is stated by the continuity plan record. How it is brought back is stated by the continuity plan record. It is set in motion by nothing, because no record says who may start a recovery. That it works is shown by the exercise record. It starts when a probe fails, a check fails or a job misses. It reads the incident, continuity plan and configuration item records. The IT agent performs it. It writes the incident record."
export const e8_7_6_8: Element = {
  id: "8.7.6.8", level: 4, parent: E8_7_6,
  pcf_id: 20913,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("restore", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ContinuityTemplate, { of: ContinuityPlan, words: "the IT infrastructure with its data" }, {
    vital: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    threats: proposed([{ record: ContinuityPlan }, { record: Incident }], TEMPLATE_DRAFT),
    time: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    way: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    declared_by: proposed({ none: "no record says who may start a recovery" }, TEMPLATE_DRAFT),
    tested: proposed({ record: Exercise }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Incident, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Incident, place: "inside" },
    { record: ContinuityPlan, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
