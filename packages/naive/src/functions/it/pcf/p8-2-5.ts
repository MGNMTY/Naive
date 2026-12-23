// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_1_7_1, E8_2, E8_2_5, E8_2_5_3, E8_2_5_4, E8_2_5_5, E8_2_5_7 } from "./handles.ts";
import { E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, ControlTemplate, CostTemplate, DecisionTemplate, Governance, InformationTemplate, MetricTemplate, PerformanceTemplate, ReportTemplate, SystemTemplate } from "../../metamodel/head-nouns.ts";
import { AuditFinding } from "../../../records/types/audit-finding.record.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { ControlTest } from "../../../records/types/control-test.record.ts";
import { Control } from "../../../records/types/control.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Department } from "../../../records/types/department.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Incident } from "../../../records/types/incident.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { Service } from "../../../records/types/service.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ItPerformanceComputation = owed("it-performance", "computation", "a computation with no module yet");
const ItServicePerformanceComputation = owed("it-service-performance", "computation", "a computation with no module yet");
const ItSpendComputation = owed("it-spend", "computation", "a computation with no module yet");
const ItMeasuresAndAllocationDecision = owed("it-measures-and-allocation", "decision", "a decision kind with no module yet", "IT measures and allocation");
const ItPerformanceReportDocument = owed("it-performance-report", "document-kind", "a document kind with no module yet", "IT performance report");
const ItPerformance = owed("it-performance", "record-type", "a derived record type with no module yet");
const ItServicePerformance = owed("it-service-performance", "record-type", "a derived record type with no module yet");
const ItSpend = owed("it-spend", "record-type", "a derived record type with no module yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const ItSpendCrossedLine = owed("it-spend-crossed-line", "trigger", "an event with no module yet", "IT spend crosses a line");
const PeriodEnded = owed("period-ended", "trigger", "a schedule with no module yet", "a period ends");

// APQC PCF 8.0, element 20682, name: "Control IT management system"
// APQC PCF 8.0, element 20682, definition: "Regulating the IT management system through performance measures, governance, analysis, and monitoring through a variety of analytic tools. Evaluate IT finances, resource, services, projects, and value for report out."
// Ours, printed from the slots below, name: "Run the governance of IT as a whole"
// Ours, printed from the slots below, definition: "Run the governance of IT as a whole, so that decisions about IT as a whole are made by the right party, under known rules, and can be checked and changed. The decisions it governs are the IT measures and allocation decision. Who holds each decision is stated by the decision rights record. Each decision is held to the control record and the IT measures and allocation decision. Whether the rules are kept is seen from it performance, which activity 8.2.5.3 computes and it spend, which activity 8.2.5.4 computes. A broken rule is answered by the IT measures and allocation decision. The governance itself changes only by the decision rights record. It starts when a period ends or IT spend crosses a line. It reads the spend register, budget, goal, project, service, it service performance, connection and control records. It is held to the decision rights record. The IT agent performs it. It writes the control record. It records the IT measures and allocation decision. It computes it performance and it spend. It compiles IT performance report."
export const e8_2_5: Element = {
  id: "8.2.5", level: 3, parent: E8_2,
  pcf_id: 20682,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(Governance, { of: ItMeasuresAndAllocationDecision, words: "IT as a whole" }, {
    decisions: proposed({ decision: ItMeasuresAndAllocationDecision }, TEMPLATE_DRAFT),
    rights: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    rules: proposed([{ record: Control }, { decision: ItMeasuresAndAllocationDecision }], TEMPLATE_DRAFT),
    watching: proposed([{ computed: ItPerformanceComputation, from: E8_2_5_3 }, { computed: ItSpendComputation, from: E8_2_5_4 }], TEMPLATE_DRAFT),
    remedy: proposed({ decision: ItMeasuresAndAllocationDecision }, TEMPLATE_DRAFT),
    amendment: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItPerformance, type: "computed", place: "inside", by: ItPerformanceComputation },
    { record: ItSpend, type: "computed", place: "inside", by: ItSpendComputation },
    { record: ItMeasuresAndAllocationDecision, type: "stored", place: "inside" },
    { record: Control, type: "stored", place: "inside" },
    { record: ItPerformanceReportDocument, type: "compiled", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: SpendRegister, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Project, place: "inside" },
    { record: Service, place: "inside" },
    { record: ItServicePerformance, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Control, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: PeriodEnded },
    { kind: "event", ref: ItSpendCrossedLine },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_8_10,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20683, name: "Determine IT performance measures"
// APQC PCF 8.0, element 20683, definition: "Determining measures for evaluating the performance of IT services in the organization. Establish key performance indicators, including the IT services performance index."
// Ours, printed from the slots below, name: "Choose each metric of IT as a whole"
// Ours, printed from the slots below, definition: "Choose each metric of IT as a whole, so that how IT as a whole is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the IT measures and allocation decision and the metric record. It is worked out by the metric record. The latest reading is it performance, which activity 8.2.5.3 computes. Later readings are compared with nothing, because no reading is marked as the one later readings are compared with. The target, and the bands around it, are stated by the IT measures and allocation decision. Who answers for it is stated by the metric record. It starts when a period ends or IT spend crosses a line. It reads the goal and service records. It is held to the decision rights record. The founder performs it. It records the IT measures and allocation decision."
export const e8_2_5_1: Element = {
  id: "8.2.5.1", level: 4, parent: E8_2_5,
  pcf_id: 20683,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.51), content: proposed("choose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: ItMeasuresAndAllocationDecision, words: "IT as a whole" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed([{ decision: ItMeasuresAndAllocationDecision }, { record: Metric }], TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ computed: ItPerformanceComputation, from: E8_2_5_3 }, TEMPLATE_DRAFT),
    baseline: proposed({ none: "no reading is marked as the one later readings are compared with" }, TEMPLATE_DRAFT),
    target: proposed({ decision: ItMeasuresAndAllocationDecision }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItMeasuresAndAllocationDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Service, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_2_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20684, name: "Define IT control points and assurance procedures governance model"
// APQC PCF 8.0, element 20684, definition: "Establishing a governance model with its own structure and functions from where full or partial control can be exercised over the entire IT management system. Specify evaluation and quality control procedures in the structure."
// Ours, printed from the slots below, name: "Set the controls on how IT is run"
// Ours, printed from the slots below, definition: "Set the controls on how IT is run, so that a mistake or a fraud in how IT is run is stopped, or seen soon after. The risk it holds down is stated by the control record. What it checks or limits is stated by the control record. It is performed by the control record. When it runs is stated by the control record. That it ran is shown by the control record and the control test record. What follows when it fails is stated by the audit finding record. It starts when a period ends or IT spend crosses a line. It reads the control, service and connection records. It is held to the decision rights record. The IT agent performs it. It writes the control record."
export const e8_2_5_2: Element = {
  id: "8.2.5.2", level: 4, parent: E8_2_5,
  pcf_id: 20684,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: Control, words: "how IT is run" }, {
    risk: proposed({ record: Control }, TEMPLATE_DRAFT),
    check: proposed({ record: Control }, TEMPLATE_DRAFT),
    by: proposed({ record: Control }, TEMPLATE_DRAFT),
    when: proposed({ record: Control }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Control }, { record: ControlTest }], TEMPLATE_DRAFT),
    failed: proposed({ record: AuditFinding }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Control, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Control, place: "inside" },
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

// APQC PCF 8.0, element 20685, name: "Monitor and analyze overall IT performance"
// APQC PCF 8.0, element 20685, definition: "Monitoring and analyzing information technology performance measures to ensure timely completion, and that quality assurance is met at all steps of IT services."
// Ours, printed from the slots below, name: "Watch the performance of IT as a whole"
// Ours, printed from the slots below, definition: "Watch the performance of IT as a whole, so that where IT as a whole falls short is seen while there is still time to act. What was expected is stated by the IT measures and allocation decision and the goal record. What happened is stated by it service performance, which activity 8.1.7.1 computes and the project record. How far apart the two are is it performance, which activity 8.2.5.3 computes. Why they differ is stated by the incident record. What is done about it is stated by the IT measures and allocation decision. It starts when the IT measures and allocation decision is taken. It reads the IT measures and allocation, it service performance, service and project records. It is held to the decision rights record. The IT agent performs it. It computes it performance."
export const e8_2_5_3: Element = {
  id: "8.2.5.3", level: 4, parent: E8_2_5,
  pcf_id: 20685,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: ItMeasuresAndAllocationDecision, words: "IT as a whole" }, {
    expected: proposed([{ decision: ItMeasuresAndAllocationDecision }, { record: Goal }], TEMPLATE_DRAFT),
    happened: proposed([{ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, { record: Project }], TEMPLATE_DRAFT),
    gap: proposed({ computed: ItPerformanceComputation, from: E8_2_5_3 }, TEMPLATE_DRAFT),
    causes: proposed({ record: Incident }, TEMPLATE_DRAFT),
    answer: proposed({ decision: ItMeasuresAndAllocationDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItPerformance, type: "computed", place: "inside", by: ItPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItMeasuresAndAllocationDecision, place: "inside" },
    { record: ItServicePerformance, place: "inside" },
    { record: Service, place: "inside" },
    { record: Project, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure timely completion", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20686, name: "Monitor and analyze IT financial performance"
// APQC PCF 8.0, element 20686, definition: "Checking and analyzing predetermined financial targets and timelines of IT management system. Monitoring their profitability, feasibility, and consistency. Study the revenues generated."
// Ours, printed from the slots below, name: "Track the cost of IT"
// Ours, printed from the slots below, definition: "Track the cost of IT, so that the business knows what IT really takes, and whether it is worth it. The amount is stated by it spend, which activity 8.2.5.4 computes. What makes it go up or down is stated by the spend register record. What it buys is stated by the spend register record and the connection record. What it is charged to is stated by the spend register record. What is done about it is stated by the IT measures and allocation decision. It starts when a period ends or IT spend crosses a line. It reads the spend register, connection and budget records. It is held to the decision rights record. The IT agent performs it. It computes it spend."
export const e8_2_5_4: Element = {
  id: "8.2.5.4", level: 4, parent: E8_2_5,
  pcf_id: 20686,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.67), content: proposed("track", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CostTemplate, { of: SpendRegister, words: "IT" }, {
    amount: proposed({ computed: ItSpendComputation, from: E8_2_5_4 }, TEMPLATE_DRAFT),
    cause: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    buys: proposed([{ record: SpendRegister }, { record: Connection }], TEMPLATE_DRAFT),
    charged_to: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    answer: proposed({ decision: ItMeasuresAndAllocationDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItSpend, type: "computed", place: "inside", by: ItSpendComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SpendRegister, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20687, name: "Monitor and analyze IT value and benefits"
// APQC PCF 8.0, element 20687, definition: "Examining and analyzing the value and benefits of IT service management to ensure benefits outweigh incurred costs."
// Ours, printed from the slots below, name: "Make the assessment of the benefit IT brings for what it costs"
// Ours, printed from the slots below, definition: "Make the assessment of the benefit IT brings for what it costs, so that whether the benefit IT brings for what it costs is good enough is known from evidence, and something is done about it. What is looked at is stated by the project record and the service record. It is held against the goal record and the project record. The evidence is stated by it spend, which activity 8.2.5.4 computes and the project record. What was found is stated by it performance, which activity 8.2.5.5 computes. Who judges is stated by nothing, because code works out the result from the projects and the spend. What is done about it is stated by the IT measures and allocation decision. It starts when the it spend record is written. It reads the project, goal and it spend records. It is held to the decision rights record. The IT agent performs it. It computes it performance."
export const e8_2_5_5: Element = {
  id: "8.2.5.5", level: 4, parent: E8_2_5,
  pcf_id: 20687,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Project, words: "the benefit IT brings for what it costs" }, {
    of: proposed([{ record: Project }, { record: Service }], TEMPLATE_DRAFT),
    against: proposed([{ record: Goal }, { record: Project }], TEMPLATE_DRAFT),
    evidence: proposed([{ computed: ItSpendComputation, from: E8_2_5_4 }, { record: Project }], TEMPLATE_DRAFT),
    found: proposed({ computed: ItPerformanceComputation, from: E8_2_5_5 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code works out the result from the projects and the spend" }, TEMPLATE_DRAFT),
    next: proposed({ decision: ItMeasuresAndAllocationDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItPerformance, type: "computed", place: "inside", by: ItPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Goal, place: "inside" },
    { record: ItSpend, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to ensure benefits", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20688, name: "Optimize IT resource allocation"
// APQC PCF 8.0, element 20688, definition: "Create process to assign and manage IT assets that support organization's strategic goals."
// Ours, printed from the slots below, name: "Make the decision about where IT's money and people go"
// Ours, printed from the slots below, definition: "Make the decision about where IT's money and people go, so that the choice about where IT's money and people go is made once, by the one who may make it, for reasons that can be read later. The question is stated by the IT measures and allocation decision. What could be chosen is stated by the IT measures and allocation decision. The options are judged by the goal record. What is known about each option is stated by it performance, which activity 8.2.5.3 computes, it spend, which activity 8.2.5.4 computes and the budget record. Who may decide is stated by the decision rights record. What follows from it is stated by the IT measures and allocation decision. It starts when the it performance record is written or the it spend record is written. It reads the it performance, it spend, budget and project records. It is held to the decision rights record. The founder performs it. It records the IT measures and allocation decision."
export const e8_2_5_6: Element = {
  id: "8.2.5.6", level: 4, parent: E8_2_5,
  pcf_id: 20688,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.46), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: ItMeasuresAndAllocationDecision, words: "where IT's money and people go" }, {
    question: proposed({ decision: ItMeasuresAndAllocationDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: ItMeasuresAndAllocationDecision }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Goal }, TEMPLATE_DRAFT),
    evidence: proposed([{ computed: ItPerformanceComputation, from: E8_2_5_3 }, { computed: ItSpendComputation, from: E8_2_5_4 }, { record: Budget }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ decision: ItMeasuresAndAllocationDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItMeasuresAndAllocationDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItPerformance, place: "inside" },
    { record: ItSpend, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Project, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_2_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to assign and manage IT assets that support organization 's strategic goals", DEFINITION_CUE, 0.8),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20689, name: "Manage IT projects and services interdependencies"
// APQC PCF 8.0, element 20689, definition: "Manage capabilities required for the successful delivery of information technology projects, which, by extension, affect the success of the overall IT services."
// Ours, printed from the slots below, name: "Keep up the information about which IT projects and services depend on each other"
// Ours, printed from the slots below, definition: "Keep up the information about which IT projects and services depend on each other, so that anyone who may see it can rely on what is on record about which IT projects and services depend on each other. What it says is stated by it performance, which activity 8.2.5.7 computes. Where it comes from is stated by the project record, the service record and the connection record. What it is used for is stated by the IT measures and allocation decision. That it is right is shown by nothing, because no record says who checked the links between projects and services. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because the links are worked out again on each read and are not kept. It starts when a period ends or IT spend crosses a line. It reads the project, service and connection records. It is held to the decision rights record. The IT agent performs it. It computes it performance."
export const e8_2_5_7: Element = {
  id: "8.2.5.7", level: 4, parent: E8_2_5,
  pcf_id: 20689,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Project, words: "which IT projects and services depend on each other" }, {
    holds: proposed({ computed: ItPerformanceComputation, from: E8_2_5_7 }, TEMPLATE_DRAFT),
    source: proposed([{ record: Project }, { record: Service }, { record: Connection }], TEMPLATE_DRAFT),
    used_for: proposed({ decision: ItMeasuresAndAllocationDecision }, TEMPLATE_DRAFT),
    correct: proposed({ none: "no record says who checked the links between projects and services" }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "the links are worked out again on each read and are not kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItPerformance, type: "computed", place: "inside", by: ItPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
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

// APQC PCF 8.0, element 20690, name: "Report IT service and project performance"
// APQC PCF 8.0, element 20690, definition: "Process of collecting, analyzing, and reporting information regarding the performance of IT services and projects."
// Ours, printed from the slots below, name: "Send the report on IT as a whole"
// Ours, printed from the slots below, definition: "Send the report on IT as a whole, so that its readers know how IT as a whole stands, and can trust the figures without asking again. Who reads it is stated by nothing, because no record names who the report on IT as a whole is sent to. What they decide with it is stated by the IT measures and allocation decision. The period it covers is stated by the IT performance report record. What it says is stated by the IT performance report record. Its figures come from it performance, which activity 8.2.5.3 computes, it spend, which activity 8.2.5.4 computes, it service performance, which activity 8.1.7.1 computes and the project record. When it is due is stated by the IT performance report record. Who stands behind it is stated by the department record. It starts when the it performance record is written or the it spend record is written. It reads the it performance, it spend, it service performance and project records. It is held to the decision rights record. The IT agent performs it. It compiles IT performance report."
export const e8_2_5_8: Element = {
  id: "8.2.5.8", level: 4, parent: E8_2_5,
  pcf_id: 20690,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.7, ["stable"]), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: ItPerformanceReportDocument, words: "IT as a whole" }, {
    readers: proposed({ none: "no record names who the report on IT as a whole is sent to" }, TEMPLATE_DRAFT),
    decides: proposed({ decision: ItMeasuresAndAllocationDecision }, TEMPLATE_DRAFT),
    period: proposed({ record: ItPerformanceReportDocument }, TEMPLATE_DRAFT),
    content: proposed({ record: ItPerformanceReportDocument }, TEMPLATE_DRAFT),
    source: proposed([{ computed: ItPerformanceComputation, from: E8_2_5_3 }, { computed: ItSpendComputation, from: E8_2_5_4 }, { computed: ItServicePerformanceComputation, from: E8_1_7_1 }, { record: Project }], TEMPLATE_DRAFT),
    due: proposed({ record: ItPerformanceReportDocument }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: Department }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItPerformanceReportDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItPerformance, place: "inside" },
    { record: ItSpend, place: "inside" },
    { record: ItServicePerformance, place: "inside" },
    { record: Project, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20692, name: "Select, deploy, and operate IT performance analytics tools"
// APQC PCF 8.0, element 20692, definition: "Select, establish, and operate analytics tool to analyze data and extract actionable and commercially relevant information on IT performance to evaluate or increase performance."
// Ours, printed from the slots below, name: "Choose and run the system for the figures on how IT is doing"
// Ours, printed from the slots below, definition: "Choose and run the system for the figures on how IT is doing, so that those who rely on the figures on how IT is doing can count on it to work, and know what happens when it does not. What it does for its users is stated by the IT measures and allocation decision. What it is made of is stated by the connection record. What it is connected to is stated by the connection record. Who uses it is stated by the permission record. How well it is working is seen from the connection record. What happens when it fails is stated by the connection record. Who answers for it is stated by the department record. It starts when a period ends or IT spend crosses a line. It reads the IT measures and allocation and connection records. It is held to the decision rights record. The founder performs it. It records the IT measures and allocation decision."
export const e8_2_5_9: Element = {
  id: "8.2.5.9", level: 4, parent: E8_2_5,
  pcf_id: 20692,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.57), content: proposed("choose and run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(SystemTemplate, { of: ItMeasuresAndAllocationDecision, words: "the figures on how IT is doing" }, {
    does: proposed({ decision: ItMeasuresAndAllocationDecision }, TEMPLATE_DRAFT),
    parts: proposed({ record: Connection }, TEMPLATE_DRAFT),
    connects: proposed({ record: Connection }, TEMPLATE_DRAFT),
    users: proposed({ record: Permission }, TEMPLATE_DRAFT),
    state: proposed({ record: Connection }, TEMPLATE_DRAFT),
    failure: proposed({ record: Connection }, TEMPLATE_DRAFT),
    owner: proposed({ record: Department }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItMeasuresAndAllocationDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItMeasuresAndAllocationDecision, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_2_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to analyze data and extract actionable and commercially relevant information on IT performance to evaluate or increase performance", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
