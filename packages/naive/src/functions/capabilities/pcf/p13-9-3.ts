// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E13, E13_7_3, E13_8_6, E13_8_10, E13_9, E13_9_3, E13_9_3_3, E13_9_3_4, E13_9_3_5 } from "./handles.ts";
import { E10_4_9 } from "../../assets/pcf/handles.ts";
import { E11_4_5 } from "../../risk-and-compliance/pcf/handles.ts";
import { E4_3_2 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VERB_CLASS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CostTemplate, PerformanceTemplate, ProcessTemplate, ReportTemplate, RequestTemplate, TrainingTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { HazardousSubstance } from "../../../records/types/hazardous-substance.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Postmortem } from "../../../records/types/postmortem.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { TrainingPlan } from "../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../records/types/training-record.record.ts";
import { WasteManifest } from "../../../records/types/waste-manifest.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const EhsPolicyDecision = owed("ehs-policy", "decision", "a decision kind with no module yet", "EHS policy");
const EhsReportDocument = owed("ehs-report", "document-kind", "a document kind with no module yet", "EHS report");
const EhsEvent = owed("ehs-event", "record-type", "the function views name it; its schema is not built");
const EhsProcessRequest = owed("ehs-process", "request", "a request kind with no module yet", "EHS process");
const EhsTrainingRequest = owed("ehs-training", "request", "a request kind with no module yet", "EHS training");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const EhsEventCrossedLine = owed("ehs-event-crossed-line", "trigger", "an event with no module yet", "an EHS event crosses a line");
const EhsReportingPeriodEnded = owed("ehs-reporting-period-ended", "trigger", "a schedule with no module yet", "the EHS reporting period ends");

// APQC PCF 8.0, element 21587, name: "Monitor and manage EHS program"
// APQC PCF 8.0, element 21587, definition: "Managing the performance, costs and benefits of EHS. Measure and report the performance of EHS. Implement plans for emergency response and pollution prevention. Train and educate employees. Provide EHS support."
// Ours, printed from the slots below, name: "Watch over the performance of the health, safety and environment program"
// Ours, printed from the slots below, definition: "Watch over the performance of the health, safety and environment program, so that where the health, safety and environment program falls short is seen while there is still time to act. What was expected is stated by the EHS policy decision and the metric record. What happened is stated by the ehs event record and the metric reading record. How far apart the two are is the EHS report record. Why they differ is stated by the postmortem record. What is done about it is stated by an EHS process request that activity 13.9.3.3 raises and an EHS training request that activity 13.9.3.5 raises. It starts when the EHS reporting period ends or an EHS event crosses a line. It reads the ehs event, metric reading, money summary and obligation records. It is held to the EHS policy record. The capabilities agent performs it. It writes the metric record. It raises an EHS process request and an EHS training request. It compiles EHS report."
export const e13_9_3: Element = {
  id: "13.9.3", level: 3, parent: E13_9,
  pcf_id: 21587,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("watch over", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: EhsEvent, words: "the health, safety and environment program" }, {
    expected: proposed([{ decision: EhsPolicyDecision }, { record: Metric }], TEMPLATE_DRAFT),
    happened: proposed([{ record: EhsEvent }, { record: MetricReading }], TEMPLATE_DRAFT),
    gap: proposed({ record: EhsReportDocument }, TEMPLATE_DRAFT),
    causes: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    answer: proposed([{ request: EhsProcessRequest, raised_by: E13_9_3_3 }, { request: EhsTrainingRequest, raised_by: E13_9_3_5 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: EhsReportDocument, type: "compiled", place: "inside" },
    { record: EhsProcessRequest, type: "stored", place: "inside" },
    { record: EhsTrainingRequest, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["compiled","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: EhsEvent, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: EhsPolicyDecision, source: E13 }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: EhsReportingPeriodEnded },
    { kind: "event", ref: EhsEventCrossedLine },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E10_4_9,"kind":"input"},{"to":E4_3_2,"kind":"control"},{"to":E11_4_5,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E13_7_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 11193, name: "Manage EHS costs and benefits"
// APQC PCF 8.0, element 11193, definition: "Administering the costs and benefits of EHS management program. Evaluate program costs to ensure that the benefits of the program always outweigh its costs."
// Ours, printed from the slots below, name: "Weigh the cost of safe work and care for the environment"
// Ours, printed from the slots below, definition: "Weigh the cost of safe work and care for the environment, so that the business knows what safe work and care for the environment really takes, and whether it is worth it. The amount is stated by the EHS report record. What makes it go up or down is stated by nothing, because nothing written says what makes this cost go up or down. What it buys is stated by the EHS report record. What it is charged to is stated by the budget record. What is done about it is stated by the EHS policy decision. It starts when the EHS reporting period ends or an EHS event crosses a line. It reads the money summary record. It is held to the EHS policy record. The capabilities agent performs it. It compiles EHS report."
export const e13_9_3_1: Element = {
  id: "13.9.3.1", level: 4, parent: E13_9_3,
  pcf_id: 11193,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.66), content: proposed("weigh", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CostTemplate, { of: E13_9, words: "safe work and care for the environment" }, {
    amount: proposed({ record: EhsReportDocument }, TEMPLATE_DRAFT),
    cause: proposed({ none: "nothing written says what makes this cost go up or down" }, TEMPLATE_DRAFT),
    buys: proposed({ record: EhsReportDocument }, TEMPLATE_DRAFT),
    charged_to: proposed({ record: Budget }, TEMPLATE_DRAFT),
    answer: proposed({ decision: EhsPolicyDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: EhsReportDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([{ record: MoneySummary, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure that the benefits of the program always outweigh its costs", DEFINITION_CUE, 0.93, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11194, name: "Measure and report EHS performance"
// APQC PCF 8.0, element 11194, definition: "Using performance techniques and indicators. Utilize number of audits or inspections performed, safety committee meetings, the number and types of findings and observations, timely preventive maintenance tasks performed, etc."
// Ours, printed from the slots below, name: "Write the report on health, safety and the environment"
// Ours, printed from the slots below, definition: "Write the report on health, safety and the environment, so that its readers know how health, safety and the environment stands, and can trust the figures without asking again. Who reads it is stated by nothing, because nothing written says who reads this report. What they decide with it is stated by the EHS policy decision and an EHS process request that activity 13.9.3.3 raises. The period it covers is stated by the metric reading record. What it says is stated by the EHS report record. Its figures come from the ehs event record and the metric reading record. When it is due is stated by the metric record. Who stands behind it is stated by the decision rights record. It starts when the EHS reporting period ends or an EHS event crosses a line. It reads the ehs event and metric reading records. It is held to the EHS policy record. The capabilities agent performs it. It writes the metric record. It compiles EHS report."
export const e13_9_3_2: Element = {
  id: "13.9.3.2", level: 4, parent: E13_9_3,
  pcf_id: 11194,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.46), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: EhsEvent, words: "health, safety and the environment" }, {
    readers: proposed({ none: "nothing written says who reads this report" }, TEMPLATE_DRAFT),
    decides: proposed([{ decision: EhsPolicyDecision }, { request: EhsProcessRequest, raised_by: E13_9_3_3 }], TEMPLATE_DRAFT),
    period: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    content: proposed({ record: EhsReportDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: EhsEvent }, { record: MetricReading }], TEMPLATE_DRAFT),
    due: proposed({ record: Metric }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: EhsReportDocument, type: "compiled", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["compiled","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: EhsEvent, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11196, name: "Implement emergency response program"
// APQC PCF 8.0, element 11196, definition: "Implementing a program for organizing, coordinating, and directing available resources to respond to the event. Conduct a risk assessment to identify potential emergency scenarios in order to create a program that ensures that resources are on hand--or quickly available--in case of emergencies."
// Ours, printed from the slots below, name: "Put in place the process for answering an emergency"
// Ours, printed from the slots below, definition: "Put in place the process for answering an emergency, so that answering an emergency comes out the same way each time, whoever does the work. What starts it is stated by the ehs event record. What it takes in is stated by nothing, because nothing written lists what must be at hand in an emergency. The steps are stated by an EHS process request that activity 13.9.3.3 raises and the process record. The rules it is held to are stated by the EHS policy decision and the obligation record. What comes out is stated by the ehs event record. Whether it goes right is seen from nothing, because drills are recorded only for the plans that keep the business running. Who answers for it is stated by the process record. It starts when the EHS reporting period ends or an EHS event crosses a line. It reads the ehs event and obligation records. It is held to the EHS policy record. The capabilities agent performs it. It raises an EHS process request."
export const e13_9_3_3: Element = {
  id: "13.9.3.3", level: 4, parent: E13_9_3,
  pcf_id: 11196,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.59), content: proposed("put in place", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Process, words: "answering an emergency" }, {
    start: proposed({ record: EhsEvent }, TEMPLATE_DRAFT),
    uses: proposed({ none: "nothing written lists what must be at hand in an emergency" }, TEMPLATE_DRAFT),
    steps: proposed([{ request: EhsProcessRequest, raised_by: E13_9_3_3 }, { record: Process }], TEMPLATE_DRAFT),
    rules: proposed([{ decision: EhsPolicyDecision }, { record: Obligation }], TEMPLATE_DRAFT),
    result: proposed({ record: EhsEvent }, TEMPLATE_DRAFT),
    watched: proposed({ none: "drills are recorded only for the plans that keep the business running" }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: EhsProcessRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: EhsEvent, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: EhsPolicyDecision, source: E13_9_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to respond to the event", DEFINITION_CUE, 0.96, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11197, name: "Implement pollution prevention program"
// APQC PCF 8.0, element 11197, definition: "Implementing a program that reduces or eliminates the creation of pollutants through increased efficiency in the use of raw materials, energy, water, or other resources. Implement a program to inspect facilities that store, manufacture, or use hazardous, toxic, or polluting materials."
// Ours, printed from the slots below, name: "Put in place the process for preventing pollution"
// Ours, printed from the slots below, definition: "Put in place the process for preventing pollution, so that preventing pollution comes out the same way each time, whoever does the work. What starts it is stated by the hazardous substance record. What it takes in is stated by the hazardous substance record and the fixed asset record. The steps are stated by an EHS process request that activity 13.9.3.4 raises and the process record. The rules it is held to are stated by the EHS policy decision and the obligation record. What comes out is stated by the waste manifest record. Whether it goes right is seen from the ehs event record. Who answers for it is stated by the process record. It starts when the EHS reporting period ends or an EHS event crosses a line. It reads the ehs event and obligation records. It is held to the EHS policy record. The capabilities agent performs it. It raises an EHS process request."
export const e13_9_3_4: Element = {
  id: "13.9.3.4", level: 4, parent: E13_9_3,
  pcf_id: 11197,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.65), content: proposed("put in place", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Process, words: "preventing pollution" }, {
    start: proposed({ record: HazardousSubstance }, TEMPLATE_DRAFT),
    uses: proposed([{ record: HazardousSubstance }, { record: FixedAsset }], TEMPLATE_DRAFT),
    steps: proposed([{ request: EhsProcessRequest, raised_by: E13_9_3_4 }, { record: Process }], TEMPLATE_DRAFT),
    rules: proposed([{ decision: EhsPolicyDecision }, { record: Obligation }], TEMPLATE_DRAFT),
    result: proposed({ record: WasteManifest }, TEMPLATE_DRAFT),
    watched: proposed({ record: EhsEvent }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: EhsProcessRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: EhsEvent, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: EhsPolicyDecision, source: E13_9_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11182, name: "Train and educate functional employees"
// APQC PCF 8.0, element 11182, definition: "Conducting programs such as on-the-job training sessions, group training workshops, and online training."
// Ours, printed from the slots below, name: "Arrange the training in working safely and without pollution"
// Ours, printed from the slots below, definition: "Arrange the training in working safely and without pollution, so that people can do what working safely and without pollution asks of them, and not only recall it. What people cannot do yet is stated by the training plan record and the ehs event record. Who is trained is stated by the training plan record. What they learn is stated by an EHS training request that activity 13.9.3.5 raises. When it happens, and who gives it, is stated by the training plan record. That they can do it now is shown by the training record. It starts when the EHS reporting period ends or an EHS event crosses a line. It reads the ehs event and obligation records. It is held to the EHS policy record. The capabilities agent performs it. It raises an EHS training request."
export const e13_9_3_5: Element = {
  id: "13.9.3.5", level: 4, parent: E13_9_3,
  pcf_id: 11182,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.55), content: proposed("arrange", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TrainingTemplate, { of: TrainingPlan, words: "working safely and without pollution" }, {
    gap: proposed([{ record: TrainingPlan }, { record: EhsEvent }], TEMPLATE_DRAFT),
    who: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    content: proposed({ request: EhsTrainingRequest, raised_by: E13_9_3_5 }, TEMPLATE_DRAFT),
    when: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    worked: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: EhsTrainingRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: EhsEvent, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: EhsPolicyDecision, source: E13_9_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11195, name: "Provide EHS support"
// APQC PCF 8.0, element 11195, definition: "Supporting employees in light of the organization's environmental, health, and safety policies and standards. Provide medical insurance, maternity leave, environmental education, training over safety, etc."
// Ours, printed from the slots below, name: "Answer each request for help with health or safety at work"
// Ours, printed from the slots below, definition: "Answer each request for help with health or safety at work, so that whoever asks for help with health or safety at work gets a fair answer in time. Who asks is stated by nothing, because no record holds a question that staff ask about safety. What is asked is stated by nothing, because no record holds a question that staff ask about safety. What entitles them to it is stated by the obligation record and the EHS policy decision. Who may answer it is stated by nothing, because nobody is named to answer these questions. By when it is answered is stated by nothing, because no time is set for an answer. The answer, and why, is stated by nothing, because no record holds the answers given. It starts when the EHS reporting period ends or an EHS event crosses a line. It reads the obligation record. It is held to the EHS policy record. The capabilities agent performs it."
export const e13_9_3_6: Element = {
  id: "13.9.3.6", level: 4, parent: E13_9_3,
  pcf_id: 11195,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("answer", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: Obligation, words: "help with health or safety at work" }, {
    asker: proposed({ none: "no record holds a question that staff ask about safety" }, TEMPLATE_DRAFT),
    asked: proposed({ none: "no record holds a question that staff ask about safety" }, TEMPLATE_DRAFT),
    entitled: proposed([{ record: Obligation }, { decision: EhsPolicyDecision }], TEMPLATE_DRAFT),
    answered_by: proposed({ none: "nobody is named to answer these questions" }, TEMPLATE_DRAFT),
    due: proposed({ none: "no time is set for an answer" }, TEMPLATE_DRAFT),
    answer: proposed({ none: "no record holds the answers given" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: hole("the design drafts answers to staff and holds them for a person, and the process lists no output that carries an answer"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([{ record: Obligation, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: EhsPolicyDecision, source: E13_9_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
