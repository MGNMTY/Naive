// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E8_1_7, E8_2_5, E8_7, E8_7_5_10, E8_7_8 } from "./handles.ts";
import { E13_5_3, E13_7_3, E13_8_4 } from "../../capabilities/pcf/handles.ts";
import { E6_5_1 } from "../../customer-service/pcf/handles.ts";
import { E5_2_1 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CapabilityTemplate, ContinuityTemplate, IssueTemplate, ProcessTemplate, RequestTemplate } from "../../metamodel/head-nouns.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { ContinuityPlan } from "../../../records/types/continuity-plan.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Exercise } from "../../../records/types/exercise.record.ts";
import { Incident } from "../../../records/types/incident.record.ts";
import { KnowledgeArticle } from "../../../records/types/knowledge-article.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { ServiceRequest } from "../../../records/types/service-request.record.ts";
import { Service } from "../../../records/types/service.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const SupportDemandComputation = owed("support-demand", "computation", "a computation with no module yet");
const EscalationDecision = owed("escalation", "decision", "a decision kind with no module yet", "escalation");
const ItSupportModelDecision = owed("it-support-model", "decision", "a decision kind with no module yet", "IT support model");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const AgentAskedForHelp = owed("agent-asked-for-help", "trigger", "a request with no module yet", "an agent asks for help");
const ConnectionFailed = owed("connection-failed", "trigger", "an event with no module yet", "a connection fails");
const PersonAskedForHelp = owed("person-asked-for-help", "trigger", "a request with no module yet", "a person asks for help");

// APQC PCF 8.0, element 20921, name: "Operate IT user support"
// APQC PCF 8.0, element 20921, definition: "Managing systematic user support functionality and capability through defined procedures. Determine, record, and monitor user requests. Execute issue/request resolution. Utilize escalation path when needed. Resolve issue/request."
// Ours, printed from the slots below, name: "Run the process for helping people with their IT"
// Ours, printed from the slots below, definition: "Run the process for helping people with their IT, so that helping people with their IT comes out the same way each time, whoever does the work. What starts it is stated by the service request record and the incident record. What it takes in is stated by the service record, the connection record, the permission record and the people record. The steps are stated by the IT support model decision. The rules it is held to are stated by the support policy record. What comes out is stated by the service request record and the incident record. Whether it goes right is seen from support demand, which activity 8.7.5.10 computes. Who answers for it is stated by the service record. It starts when a person asks for help, an agent asks for help or a connection fails. It reads the support policy, permission, connection, service and people records. The IT agent performs it. It writes the service request and incident records."
export const e8_7_8: Element = {
  id: "8.7.8", level: 3, parent: E8_7,
  pcf_id: 20921,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.66), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: ServiceRequest, words: "helping people with their IT" }, {
    start: proposed([{ record: ServiceRequest }, { record: Incident }], TEMPLATE_DRAFT),
    uses: proposed([{ record: Service }, { record: Connection }, { record: Permission }, { record: People }], TEMPLATE_DRAFT),
    steps: proposed({ decision: ItSupportModelDecision }, TEMPLATE_DRAFT),
    rules: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    result: proposed([{ record: ServiceRequest }, { record: Incident }], TEMPLATE_DRAFT),
    watched: proposed({ computed: SupportDemandComputation, from: E8_7_5_10 }, TEMPLATE_DRAFT),
    owner: proposed({ record: Service }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceRequest, type: "stored", place: "inside" },
    { record: Incident, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: SupportPolicy, place: "inside" },
    { record: Permission, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Service, place: "inside" },
    { record: People, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "request", ref: PersonAskedForHelp },
    { kind: "request", ref: AgentAskedForHelp },
    { kind: "event", ref: ConnectionFailed },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_7_3,"kind":"input"},{"to":E5_2_1,"kind":"input"},{"to":E8_1_7,"kind":"input"},{"to":E8_2_5,"kind":"input"},{"to":E13_5_3,"kind":"input"},{"to":E6_5_1,"kind":"input"},{"to":E13_8_4,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20922, name: "Triage IT issues/requests"
// APQC PCF 8.0, element 20922, definition: "Evaluate and assign IT issues/requests accordingly to allow for the correct routing of IT issues to the relevant support teams."
// Ours, printed from the slots below, name: "Sort and route each request for IT help of any kind"
// Ours, printed from the slots below, definition: "Sort and route each request for IT help of any kind, so that whoever asks for IT help of any kind gets a fair answer in time. Who asks is stated by the service request record and the people record. What is asked is stated by the service request record. What entitles them to it is stated by the support policy record. Who may answer it is stated by the service record. By when it is answered is stated by the support policy record. The answer, and why, is stated by the service request record. Its other object is each issue with an IT service that someone reports, so that what has gone wrong with an IT service that someone reports is put right, and does not come back. What went wrong is stated by the incident record. Whom it harms, and how badly, is stated by the incident record. Why it happened is stated by the incident record. What puts it right is stated by the incident record. Who answers for it is stated by the service record. That it is over is shown by the incident record. It starts when a person asks for help, an agent asks for help or a connection fails. It reads the people, service, connection and support policy records. The IT agent performs it. It writes the incident and service request records."
export const e8_7_8_1: Element = {
  id: "8.7.8.1", level: 4, parent: E8_7_8,
  pcf_id: 20922,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.47), content: proposed("sort and route", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: ServiceRequest, words: "IT help of any kind" }, {
    asker: proposed([{ record: ServiceRequest }, { record: People }], TEMPLATE_DRAFT),
    asked: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
    entitled: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: Service }, TEMPLATE_DRAFT),
    due: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    answer: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(IssueTemplate, { of: Incident, words: "an IT service that someone reports" }, {
      what: proposed({ record: Incident }, TEMPLATE_DRAFT),
      harmed: proposed({ record: Incident }, TEMPLATE_DRAFT),
      cause: proposed({ record: Incident }, TEMPLATE_DRAFT),
      fix: proposed({ record: Incident }, TEMPLATE_DRAFT),
      owner: proposed({ record: Service }, TEMPLATE_DRAFT),
      closed_when: proposed({ record: Incident }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Incident, type: "stored", place: "inside" },
    { record: ServiceRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Service, place: "inside" },
    { record: Connection, place: "inside" },
    { record: SupportPolicy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to allow for the correct routing of IT issues to the relevant support teams", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20923, name: "Provide IT resolution capabilities"
// APQC PCF 8.0, element 20923, definition: "Providing the necessary skills and competencies required to efficiently provide IT resolution through the support structure."
// Ours, printed from the slots below, name: "Provide the capability for solving the IT problems people bring"
// Ours, printed from the slots below, definition: "Provide the capability for solving the IT problems people bring, so that the business can do what solving the IT problems people bring asks of it when it is needed. What it lets the business do is stated by the support policy record. How well it can do it today is stated by support demand, which activity 8.7.5.10 computes. How well it needs to is stated by the support policy record. It rests on the IT support model decision, the team plan record and the knowledge article record. What the shortfall costs is stated by nothing, because no record puts a cost on an IT problem left unsolved. Who answers for it is stated by the team plan record. It starts when a person asks for help, an agent asks for help or a connection fails. It reads the support policy record. The IT agent performs it. It writes the service request record."
export const e8_7_8_2: Element = {
  id: "8.7.8.2", level: 4, parent: E8_7_8,
  pcf_id: 20923,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.32), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CapabilityTemplate, { of: ServiceRequest, words: "solving the IT problems people bring" }, {
    does: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    level: proposed({ computed: SupportDemandComputation, from: E8_7_5_10 }, TEMPLATE_DRAFT),
    needed: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    rests_on: proposed([{ decision: ItSupportModelDecision }, { record: TeamPlan }, { record: KnowledgeArticle }], TEMPLATE_DRAFT),
    shortfall: proposed({ none: "no record puts a cost on an IT problem left unsolved" }, TEMPLATE_DRAFT),
    owner: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: SupportPolicy, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20925, name: "Manage IT user requests"
// APQC PCF 8.0, element 20925, definition: "Creating an effective plan and structure to address and resolve requests of IT users. Determine, record, and monitor user requests. Obtain information about the effectiveness and performance of the user request handling process from the IT users through various means."
// Ours, printed from the slots below, name: "Approve and track each request for access, equipment or software"
// Ours, printed from the slots below, definition: "Approve and track each request for access, equipment or software, so that whoever asks for access, equipment or software gets a fair answer in time. Who asks is stated by the service request record and the people record. What is asked is stated by the service request record. What entitles them to it is stated by the permission record. Who may answer it is stated by the decision rights record. By when it is answered is stated by the service request record. The answer, and why, is stated by the service request record. It starts when a person asks for help, an agent asks for help or a connection fails. It reads the service request, people and permission records. The IT agent performs it. It writes the service request record."
export const e8_7_8_3: Element = {
  id: "8.7.8.3", level: 4, parent: E8_7_8,
  pcf_id: 20925,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("approve and track", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: ServiceRequest, words: "access, equipment or software" }, {
    asker: proposed([{ record: ServiceRequest }, { record: People }], TEMPLATE_DRAFT),
    asked: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
    entitled: proposed({ record: Permission }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
    answer: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceRequest, place: "inside" },
    { record: People, place: "inside" },
    { record: Permission, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20926, name: "Escalate IT requests"
// APQC PCF 8.0, element 20926, definition: "Follow processes and procedures to escalate IT requests to required levels for resolution or effective decision making when necessary."
// Ours, printed from the slots below, name: "Pass up each request for IT help that the first helper cannot settle"
// Ours, printed from the slots below, definition: "Pass up each request for IT help that the first helper cannot settle, so that whoever asks for IT help that the first helper cannot settle gets a fair answer in time. Who asks is stated by the service request record and the people record. What is asked is stated by the service request record. What entitles them to it is stated by the support policy record. Who may answer it is stated by the escalation decision. By when it is answered is stated by the support policy record. The answer, and why, is stated by the service request record. It starts when a person asks for help, an agent asks for help or a connection fails. It reads the service request, support policy and people records. The IT agent performs it. It writes the service request record."
export const e8_7_8_4: Element = {
  id: "8.7.8.4", level: 4, parent: E8_7_8,
  pcf_id: 20926,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("pass up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: ServiceRequest, words: "IT help that the first helper cannot settle" }, {
    asker: proposed([{ record: ServiceRequest }, { record: People }], TEMPLATE_DRAFT),
    asked: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
    entitled: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    answered_by: proposed({ decision: EscalationDecision }, TEMPLATE_DRAFT),
    due: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    answer: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceRequest, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20927, name: "Resolve IT issues/requests"
// APQC PCF 8.0, element 20927, definition: "Creating a structure to resolve issues/requests of IT services using different mechanisms."
// Ours, printed from the slots below, name: "Resolve each issue with the IT a person uses"
// Ours, printed from the slots below, definition: "Resolve each issue with the IT a person uses, so that what has gone wrong with the IT a person uses is put right, and does not come back. What went wrong is stated by the service request record and the incident record. Whom it harms, and how badly, is stated by the service request record and the incident record. Why it happened is stated by the incident record. What puts it right is stated by the service request record and the incident record. Who answers for it is stated by the service record. That it is over is shown by the service request record and the incident record. Its other object is each request for something IT has agreed to provide, so that whoever asks for something IT has agreed to provide gets a fair answer in time. Who asks is stated by the service request record. What is asked is stated by the service request record. What entitles them to it is stated by the service request record. Who may answer it is stated by the service record. By when it is answered is stated by the service request record. The answer, and why, is stated by the service request record. It starts when a person asks for help, an agent asks for help or a connection fails. It reads the service request, service, connection and permission records. The IT agent performs it. It writes the service request record."
export const e8_7_8_5: Element = {
  id: "8.7.8.5", level: 4, parent: E8_7_8,
  pcf_id: 20927,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("resolve", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(IssueTemplate, { of: ServiceRequest, words: "the IT a person uses" }, {
    what: proposed([{ record: ServiceRequest }, { record: Incident }], TEMPLATE_DRAFT),
    harmed: proposed([{ record: ServiceRequest }, { record: Incident }], TEMPLATE_DRAFT),
    cause: proposed({ record: Incident }, TEMPLATE_DRAFT),
    fix: proposed([{ record: ServiceRequest }, { record: Incident }], TEMPLATE_DRAFT),
    owner: proposed({ record: Service }, TEMPLATE_DRAFT),
    closed_when: proposed([{ record: ServiceRequest }, { record: Incident }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(RequestTemplate, { of: ServiceRequest, words: "something IT has agreed to provide" }, {
      asker: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
      asked: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
      entitled: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
      answered_by: proposed({ record: Service }, TEMPLATE_DRAFT),
      due: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
      answer: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceRequest, place: "inside" },
    { record: Service, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Permission, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20928, name: "Execute IT continuity and recovery action"
// APQC PCF 8.0, element 20928, definition: "Successfully implement preventive measures to manage IT risk of exposure to internal and external threats. Integrating the disciplines of Emergency Response, Crisis Management, Disaster Recovery (technology continuity) and Business Continuity for IT."
// Ours, printed from the slots below, name: "Restore the continuity of each IT service people depend on"
// Ours, printed from the slots below, definition: "Restore the continuity of each IT service people depend on, so that each IT service people depend on keeps going, or comes back in time, when something breaks. What must not stop is stated by the service record. What could stop it is stated by the incident record. How long it may stop is stated by the continuity plan record. How it is brought back is stated by the continuity plan record and the incident record. It is set in motion by nothing, because no record says who may start a recovery. That it works is shown by the exercise record. It starts when a person asks for help, an agent asks for help or a connection fails. It reads the incident, service and connection records. The IT agent performs it. It writes the incident record."
export const e8_7_8_6: Element = {
  id: "8.7.8.6", level: 4, parent: E8_7_8,
  pcf_id: 20928,
  verb: { generic: proposed("preserve", TEMPLATE_DRAFT), content: proposed("restore", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ContinuityTemplate, { of: ContinuityPlan, words: "each IT service people depend on" }, {
    vital: proposed({ record: Service }, TEMPLATE_DRAFT),
    threats: proposed({ record: Incident }, TEMPLATE_DRAFT),
    time: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    way: proposed([{ record: ContinuityPlan }, { record: Incident }], TEMPLATE_DRAFT),
    declared_by: proposed({ none: "no record says who may start a recovery" }, TEMPLATE_DRAFT),
    tested: proposed({ record: Exercise }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Incident, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Incident, place: "inside" },
    { record: Service, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
