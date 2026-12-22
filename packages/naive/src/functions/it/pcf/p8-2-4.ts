// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_1_6, E8_1_7, E8_1_7_1, E8_2, E8_2_4, E8_2_4_7, E8_2_5, E8_3_8, E8_5_5, E8_7_3, E8_7_6, E8_7_7, E8_7_8 } from "./handles.ts";
import { E13_1_4, E13_6_4 } from "../../capabilities/pcf/handles.ts";
import { E5_3_3, E5_3_4, E5_4_2, E5_4_3 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ClassificationTemplate, DecisionTemplate, DesignTemplate, GoalTemplate, PerformanceTemplate, RequirementTemplate, StrategyTemplate, SystemTemplate } from "../../metamodel/head-nouns.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Incident } from "../../../records/types/incident.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Service } from "../../../records/types/service.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ItPerformanceComputation = owed("it-performance", "computation", "a computation with no module yet");
const ItServicePerformanceComputation = owed("it-service-performance", "computation", "a computation with no module yet");
const VenturePhaseControl = owed("venture-phase", "control", "a rule the function views name, with no module yet", "venture phase");
const ServiceManagementStrategyDecision = owed("service-management-strategy", "decision", "a decision kind with no module yet", "service management strategy");
const ItServiceCatalogDocument = owed("it-service-catalog", "document-kind", "a document kind with no module yet", "IT service catalog");
const ItPerformance = owed("it-performance", "record-type", "a derived record type with no module yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const IntakeFinished = owed("intake-finished", "trigger", "an event with no module yet", "the intake of a new business is finished");
const ServiceKindsChanged = owed("service-kinds-changed", "trigger", "an event with no module yet", "the services in the catalog change kind");

// APQC PCF 8.0, element 20674, name: "Define IT service management strategy"
// APQC PCF 8.0, element 20674, definition: "Defining perspective, position, plans, and patterns needed to execute designing, delivering, managing, and improving the way information technology is used within an organization."
// Ours, printed from the slots below, name: "Decide the strategy for running IT services"
// Ours, printed from the slots below, definition: "Decide the strategy for running IT services, so that the separate choices about running IT services pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the incident record. The approach chosen is stated by the service management strategy decision. What it chooses not to do is stated by the service management strategy decision. Why it should work is stated by the service management strategy decision. Whether it works is seen from it performance, which activity 8.2.4.7 computes. It is settled, and changed, only by the decision rights record. It starts when the intake of a new business is finished or the services in the catalog change kind. It reads the process, support policy, goal and service records. It is held to the decision rights and venture phase records. The IT agent performs it. It records the service management strategy decision. It computes it performance."
export const e8_2_4: Element = {
  id: "8.2.4", level: 3, parent: E8_2,
  pcf_id: 20674,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("decide", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: ServiceManagementStrategyDecision, words: "running IT services" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: Incident }, TEMPLATE_DRAFT),
    approach: proposed({ decision: ServiceManagementStrategyDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: ServiceManagementStrategyDecision }, TEMPLATE_DRAFT),
    grounds: proposed({ decision: ServiceManagementStrategyDecision }, TEMPLATE_DRAFT),
    progress: proposed({ computed: ItPerformanceComputation, from: E8_2_4_7 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceManagementStrategyDecision, type: "stored", place: "inside" },
    { record: ItPerformance, type: "computed", place: "inside", by: ItPerformanceComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Service, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: VenturePhaseControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: ServiceKindsChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to execute designing", DEFINITION_CUE, 0.79, ["grounded"]),
  arrows: proposed([{"to":E5_3_3,"kind":"control"},{"to":E5_3_4,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E8_3_8,"kind":"control"},{"to":E8_5_5,"kind":"control"},{"to":E8_7_8,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E8_7_7,"kind":"control"},{"to":E13_1_4,"kind":"control"},{"to":E5_4_3,"kind":"control"},{"to":E8_1_6,"kind":"control"},{"to":E8_1_7,"kind":"control"},{"to":E8_2_5,"kind":"control"},{"to":E8_7_3,"kind":"control"},{"to":E13_6_4,"kind":"control"}], PAIRWISE_ARROWS, 0.97),
};

// APQC PCF 8.0, element 20675, name: "Establish IT service management strategy and goals"
// APQC PCF 8.0, element 20675, definition: "Implementing strategy for designing, delivering, managing, and improving the way information technology be used in the organization. The goal of IT Service Management is to ensure that the right processes, people, and technology are in place to meet business goals."
// Ours, printed from the slots below, name: "Set each goal for running IT services"
// Ours, printed from the slots below, definition: "Set each goal for running IT services, so that everyone working on running IT services can tell what is meant to become true, and whether it has. What is true once it is met is stated by the service management strategy decision. The figure that shows it is stated by the service management strategy decision. The date it is meant for is stated by the service management strategy decision. Who answers for it is stated by the service management strategy decision. The larger goal it serves is stated by the goal record. It is set, and changed, only by the decision rights record. It starts when the intake of a new business is finished or the services in the catalog change kind. It reads the goal and service records. It is held to the decision rights and venture phase records. The founder performs it. It records the service management strategy decision."
export const e8_2_4_1: Element = {
  id: "8.2.4.1", level: 4, parent: E8_2_4,
  pcf_id: 20675,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: ServiceManagementStrategyDecision, words: "running IT services" }, {
    true_when: proposed({ decision: ServiceManagementStrategyDecision }, TEMPLATE_DRAFT),
    measure: proposed({ decision: ServiceManagementStrategyDecision }, TEMPLATE_DRAFT),
    due: proposed({ decision: ServiceManagementStrategyDecision }, TEMPLATE_DRAFT),
    owner: proposed({ decision: ServiceManagementStrategyDecision }, TEMPLATE_DRAFT),
    serves: proposed({ record: Goal }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceManagementStrategyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Service, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E8_2_4 },
    { ref: VenturePhaseControl, source: E8_2_4 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet business goals", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20676, name: "Identify IT service operating and process requirements"
// APQC PCF 8.0, element 20676, definition: "Identifying operating and process requirement for designing, delivering, managing, and improving the way information technology be used in the organization."
// Ours, printed from the slots below, name: "Identify each requirement of the processes behind each IT service"
// Ours, printed from the slots below, definition: "Identify each requirement of the processes behind each IT service, so that whoever makes the processes behind each IT service, and whoever checks it, mean the same thing by done. What must hold is stated by the service management strategy decision. Where it comes from is stated by the service record and the support policy record. What must meet it is stated by the process record. By when it must hold is stated by the service management strategy decision. That it holds is shown by the process record. It is changed or dropped only by the decision rights record. It starts when the intake of a new business is finished or the services in the catalog change kind. It reads the service, process and support policy records. It is held to the decision rights and venture phase records. The IT agent performs it. It records the service management strategy decision."
export const e8_2_4_2: Element = {
  id: "8.2.4.2", level: 4, parent: E8_2_4,
  pcf_id: 20676,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: Process, words: "the processes behind each IT service" }, {
    must_hold: proposed({ decision: ServiceManagementStrategyDecision }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Service }, { record: SupportPolicy }], TEMPLATE_DRAFT),
    met_by: proposed({ record: Process }, TEMPLATE_DRAFT),
    due: proposed({ decision: ServiceManagementStrategyDecision }, TEMPLATE_DRAFT),
    check: proposed({ record: Process }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceManagementStrategyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: Process, place: "inside" },
    { record: SupportPolicy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20677, name: "Define IT service catalog"
// APQC PCF 8.0, element 20677, definition: "Create and design an organized and curated collection of all IT-related services that can be performed by, for, or within the organization."
// Ours, printed from the slots below, name: "Settle the classification of IT services"
// Ours, printed from the slots below, definition: "Settle the classification of IT services, so that two people put the same IT services in the same group. The groups are stated by the service management strategy decision and the service record. Which group is part of which is stated by nothing, because the catalog has one level of kinds and no kind sits inside another. What puts a thing in a group is stated by the service management strategy decision. Who relies on it is stated by the IT service catalog record. It is changed only by the decision rights record. It starts when the intake of a new business is finished or the services in the catalog change kind. It reads the service record. It is held to the decision rights record. The founder performs it. It records the service management strategy decision."
export const e8_2_4_3: Element = {
  id: "8.2.4.3", level: 4, parent: E8_2_4,
  pcf_id: 20677,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("settle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ClassificationTemplate, { of: Service, words: "IT services" }, {
    groups: proposed([{ decision: ServiceManagementStrategyDecision }, { record: Service }], TEMPLATE_DRAFT),
    order: proposed({ none: "the catalog has one level of kinds and no kind sits inside another" }, TEMPLATE_DRAFT),
    test: proposed({ decision: ServiceManagementStrategyDecision }, TEMPLATE_DRAFT),
    used_by: proposed({ record: ItServiceCatalogDocument }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceManagementStrategyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Service, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_2_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20678, name: "Establish IT service management framework"
// APQC PCF 8.0, element 20678, definition: "Create a layered structure for IT service management framework ensuring right processes, people, and technology are in place to meet business goals."
// Ours, printed from the slots below, name: "Choose the design of the way IT services are run"
// Ours, printed from the slots below, definition: "Choose the design of the way IT services are run, so that whoever makes the way IT services are run knows what to make, and it does what it is for once made. What it must do is stated by the goal record. Its parts, and how they fit, are stated by the service management strategy decision and the process record. How it behaves in use is stated by the process record. What it must stay within is stated by the service management strategy decision. Why this was chosen is stated by the service management strategy decision. That it works is shown by it performance, which activity 8.2.4.7 computes. It is approved only by the decision rights record. It starts when the intake of a new business is finished or the services in the catalog change kind. It reads the process and goal records. It is held to the decision rights record. The founder performs it. It records the service management strategy decision."
export const e8_2_4_4: Element = {
  id: "8.2.4.4", level: 4, parent: E8_2_4,
  pcf_id: 20678,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("choose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: ServiceManagementStrategyDecision, words: "the way IT services are run" }, {
    does: proposed({ record: Goal }, TEMPLATE_DRAFT),
    made_of: proposed([{ decision: ServiceManagementStrategyDecision }, { record: Process }], TEMPLATE_DRAFT),
    behaves: proposed({ record: Process }, TEMPLATE_DRAFT),
    limits: proposed({ decision: ServiceManagementStrategyDecision }, TEMPLATE_DRAFT),
    why: proposed({ decision: ServiceManagementStrategyDecision }, TEMPLATE_DRAFT),
    shown_by: proposed({ computed: ItPerformanceComputation, from: E8_2_4_7 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceManagementStrategyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_2_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet business goals", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20679, name: "Define and implement IT service management"
// APQC PCF 8.0, element 20679, definition: "Defining and implementing activities involved in designing, creating, delivering, supporting, and managing the lifecycle of information technology services within an organization."
// Ours, printed from the slots below, name: "Make the decision about which IT processes the business runs and which it leaves off"
// Ours, printed from the slots below, definition: "Make the decision about which IT processes the business runs and which it leaves off, so that the choice about which IT processes the business runs and which it leaves off is made once, by the one who may make it, for reasons that can be read later. The question is stated by the service management strategy decision. What could be chosen is stated by the process record. The options are judged by the goal record. What is known about each option is stated by the process record and the service record. Who may decide is stated by the decision rights record. What follows from it is stated by the service management strategy decision and the process record. It starts when the intake of a new business is finished or the services in the catalog change kind. It reads the process and service records. It is held to the decision rights and venture phase records. The founder performs it. It records the service management strategy decision."
export const e8_2_4_5: Element = {
  id: "8.2.4.5", level: 4, parent: E8_2_4,
  pcf_id: 20679,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: ServiceManagementStrategyDecision, words: "which IT processes the business runs and which it leaves off" }, {
    question: proposed({ decision: ServiceManagementStrategyDecision }, TEMPLATE_DRAFT),
    options: proposed({ record: Process }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Goal }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Process }, { record: Service }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ decision: ServiceManagementStrategyDecision }, { record: Process }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceManagementStrategyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: Service, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E8_2_4 },
    { ref: VenturePhaseControl, source: E8_2_4 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20680, name: "Define and deploy support service management process tools and methods"
// APQC PCF 8.0, element 20680, definition: "Establishing services for providing support to users of IT services and solutions. Define the plethora of services along with tools and methods by which the organization assists users of computers, software products, or other electronic/mechanical products."
// Ours, printed from the slots below, name: "Choose the system for help with IT"
// Ours, printed from the slots below, definition: "Choose the system for help with IT, so that those who rely on help with IT can count on it to work, and know what happens when it does not. What it does for its users is stated by the service record and the service management strategy decision. What it is made of is stated by the service management strategy decision. What it is connected to is stated by the connection record. Who uses it is stated by the service record. How well it is working is seen from it performance, which activity 8.2.4.7 computes. What happens when it fails is stated by the connection record. Who answers for it is stated by the service record. It starts when the intake of a new business is finished or the services in the catalog change kind. It reads the support policy and service records. It is held to the decision rights record. The founder performs it. It records the service management strategy decision."
export const e8_2_4_6: Element = {
  id: "8.2.4.6", level: 4, parent: E8_2_4,
  pcf_id: 20680,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("choose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(SystemTemplate, { of: ServiceManagementStrategyDecision, words: "help with IT" }, {
    does: proposed([{ record: Service }, { decision: ServiceManagementStrategyDecision }], TEMPLATE_DRAFT),
    parts: proposed({ decision: ServiceManagementStrategyDecision }, TEMPLATE_DRAFT),
    connects: proposed({ record: Connection }, TEMPLATE_DRAFT),
    users: proposed({ record: Service }, TEMPLATE_DRAFT),
    state: proposed({ computed: ItPerformanceComputation, from: E8_2_4_7 }, TEMPLATE_DRAFT),
    failure: proposed({ record: Connection }, TEMPLATE_DRAFT),
    owner: proposed({ record: Service }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceManagementStrategyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportPolicy, place: "inside" },
    { record: Service, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_2_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20681, name: "Monitor and report IT performance"
// APQC PCF 8.0, element 20681, definition: "Supervising, analyzing, and reporting performance of information technology to ensure they are on-course and on-schedule in meeting the organizational objectives and performance targets."
// Ours, printed from the slots below, name: "Watch the performance of the work of running IT services"
// Ours, printed from the slots below, definition: "Watch the performance of the work of running IT services, so that where the work of running IT services falls short is seen while there is still time to act. What was expected is stated by the service management strategy decision and the goal record. What happened is stated by the service record and it service performance, which activity 8.1.7.1 computes. How far apart the two are is it performance, which activity 8.2.4.7 computes. Why they differ is stated by the incident record. What is done about it is stated by the service management strategy decision. It starts when the service management strategy decision is taken. It reads the service management strategy, service and goal records. It is held to the decision rights and venture phase records. The IT agent performs it. It computes it performance."
export const e8_2_4_7: Element = {
  id: "8.2.4.7", level: 4, parent: E8_2_4,
  pcf_id: 20681,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: ServiceManagementStrategyDecision, words: "the work of running IT services" }, {
    expected: proposed([{ decision: ServiceManagementStrategyDecision }, { record: Goal }], TEMPLATE_DRAFT),
    happened: proposed([{ record: Service }, { computed: ItServicePerformanceComputation, from: E8_1_7_1 }], TEMPLATE_DRAFT),
    gap: proposed({ computed: ItPerformanceComputation, from: E8_2_4_7 }, TEMPLATE_DRAFT),
    causes: proposed({ record: Incident }, TEMPLATE_DRAFT),
    answer: proposed({ decision: ServiceManagementStrategyDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItPerformance, type: "computed", place: "inside", by: ItPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceManagementStrategyDecision, place: "inside" },
    { record: Service, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure they are on - course", DEFINITION_CUE, 0.99),
  arrows: derived(readersOfWhatItWrites),
};
