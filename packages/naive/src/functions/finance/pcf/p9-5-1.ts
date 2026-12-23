// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E9, E9_1_3, E9_5, E9_5_1, E9_5_1_3, E9_5_1_5, E9_5_2 } from "./handles.ts";
import { E13_1_4, E13_7_3, E13_8_5, E13_8_6, E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { E12_4_4 } from "../../external-relationships/pcf/handles.ts";
import { E7_1_2, E7_5_4, E7_7_1, E7_7_4, E7_7_5, E7_7_7, E7_7_8 } from "../../human-capital/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ControlTemplate, InformationTemplate, MetricTemplate, PolicyTemplate, ProcessTemplate, ReportTemplate } from "../../metamodel/head-nouns.ts";
import { Control } from "../../../records/types/control.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { ElementOwners } from "../../../records/types/element-owners.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { PayRun } from "../../../records/types/pay-run.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { ServiceEngagement } from "../../../records/types/service-engagement.record.ts";
import { Timesheet } from "../../../records/types/timesheet.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const LeaveAndUtilizationComputation = owed("leave-and-utilization", "computation", "a computation with no module yet");
const TimePolicyControl = owed("time-policy", "control", "a rule the function views name, with no module yet", "time policy");
const LeaveAndUtilization = owed("leave-and-utilization", "record-type", "a derived record type with no module yet");
const TimeEntry = owed("time-entry", "record-type", "the function views name it; its schema is not built");
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const PayPeriodEnded = owed("pay-period-ended", "trigger", "a schedule with no module yet", "a pay period ends");
const TimeLogged = owed("time-logged", "trigger", "an event with no module yet", "a person logs time");

// APQC PCF 8.0, element 10753, name: "Report time"
// APQC PCF 8.0, element 10753, definition: "Recording the reporting time of employees on-site. Track working days, salary calculations, holidays taken, number of hours spend in the office, billing hours, etc."
// Ours, printed from the slots below, name: "Keep the information about the hours people work and the leave they take"
// Ours, printed from the slots below, definition: "Keep the information about the hours people work and the leave they take, so that anyone who may see it can rely on what is on record about the hours people work and the leave they take. What it says is stated by the time entry record and leave and utilization, which activity 9.5.1.3 computes. Where it comes from is stated by the time entry record and the people record. What it is used for is stated by the pay run record and the invoice record. That it is right is shown by the timesheet record. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because no record says how long hours and leave are kept. It starts when a pay period ends or a person logs time. It reads the people, service engagement and project records. It is held to the time policy record. The finance agent performs it. It writes the time entry and policy records. It computes leave and utilization."
export const e9_5_1: Element = {
  id: "9.5.1", level: 3, parent: E9_5,
  pcf_id: 10753,
  verb: { generic: proposed("preserve", TEMPLATE_DRAFT), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: TimeEntry, words: "the hours people work and the leave they take" }, {
    holds: proposed([{ record: TimeEntry }, { computed: LeaveAndUtilizationComputation, from: E9_5_1_3 }], TEMPLATE_DRAFT),
    source: proposed([{ record: TimeEntry }, { record: People }], TEMPLATE_DRAFT),
    used_for: proposed([{ record: PayRun }, { record: Invoice }], TEMPLATE_DRAFT),
    correct: proposed({ record: Timesheet }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long hours and leave are kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: TimeEntry, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: LeaveAndUtilization, type: "computed", place: "inside", by: LeaveAndUtilizationComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: Project, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: TimePolicyControl, source: E9 }], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: PayPeriodEnded },
    { kind: "event", ref: TimeLogged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E7_5_4,"kind":"input"},{"to":E7_7_4,"kind":"input"},{"to":E7_7_7,"kind":"input"},{"to":E7_7_8,"kind":"input"},{"to":E9_5_2,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E7_1_2,"kind":"input"},{"to":E7_7_1,"kind":"input"},{"to":E7_7_5,"kind":"input"},{"to":E9_1_3,"kind":"input"},{"to":E13_1_4,"kind":"input"},{"to":E12_4_4,"kind":"input"},{"to":E13_8_10,"kind":"input"}], PAIRWISE_ARROWS, 0.98),
};

// APQC PCF 8.0, element 10853, name: "Establish policies and procedures"
// APQC PCF 8.0, element 10853, definition: "Developing policies and procedures for the HR function to calculate compensation."
// Ours, printed from the slots below, name: "Write the policy on working hours, overtime and leave"
// Ours, printed from the slots below, definition: "Write the policy on working hours, overtime and leave, so that every case of working hours, overtime and leave is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from leave and utilization, which activity 9.5.1.3 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. Its other object is the process for recording hours and leave, so that recording hours and leave comes out the same way each time, whoever does the work. What starts it is stated by the process record. What it takes in is stated by the people record, the project record and the service engagement record. The steps are stated by the process record. The rules it is held to are stated by the policy record. What comes out is stated by the time entry record. Whether it goes right is seen from the process record. Who answers for it is stated by the process record. It starts when a pay period ends or a person logs time. It reads the people record. It is held to the time policy record. The finance agent performs it. It writes the policy record."
export const e9_5_1_1: Element = {
  id: "9.5.1.1", level: 4, parent: E9_5_1,
  pcf_id: 10853,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: TimeEntry, words: "working hours, overtime and leave" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: LeaveAndUtilizationComputation, from: E9_5_1_3 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ProcessTemplate, { of: TimeEntry, words: "recording hours and leave" }, {
      start: proposed({ record: Process }, TEMPLATE_DRAFT),
      uses: proposed([{ record: People }, { record: Project }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
      steps: proposed({ record: Process }, TEMPLATE_DRAFT),
      rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
      result: proposed({ record: TimeEntry }, TEMPLATE_DRAFT),
      watched: proposed({ record: Process }, TEMPLATE_DRAFT),
      owner: proposed({ record: Process }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: People, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10854, name: "Collect and record employee time worked"
// APQC PCF 8.0, element 10854, definition: "Tracking billing hours of each employee on daily basis."
// Ours, printed from the slots below, name: "Collect the information about each person's hours, day by day"
// Ours, printed from the slots below, definition: "Collect the information about each person's hours, day by day, so that anyone who may see it can rely on what is on record about each person's hours, day by day. What it says is stated by the time entry record. Where it comes from is stated by the people record, the project record and the service engagement record. What it is used for is stated by the pay run record. That it is right is shown by the timesheet record. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because no record says how long hours and leave are kept. It starts when a pay period ends or a person logs time. It reads the people, service engagement and project records. It is held to the time policy record. The finance agent performs it. It writes the time entry record."
export const e9_5_1_2: Element = {
  id: "9.5.1.2", level: 4, parent: E9_5_1,
  pcf_id: 10854,
  verb: { generic: proposed("combine", TEMPLATE_DRAFT), content: proposed("collect", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: TimeEntry, words: "each person's hours, day by day" }, {
    holds: proposed({ record: TimeEntry }, TEMPLATE_DRAFT),
    source: proposed([{ record: People }, { record: Project }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    used_for: proposed({ record: PayRun }, TEMPLATE_DRAFT),
    correct: proposed({ record: Timesheet }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long hours and leave are kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TimeEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: Project, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: TimePolicyControl, source: E9_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10855, name: "Analyze and report paid and unpaid leave"
// APQC PCF 8.0, element 10855, definition: "Tracking leaves allowed and taken by employees."
// Ours, printed from the slots below, name: "Prepare the report on each person's paid and unpaid leave"
// Ours, printed from the slots below, definition: "Prepare the report on each person's paid and unpaid leave, so that its readers know how each person's paid and unpaid leave stands, and can trust the figures without asking again. Who reads it is stated by nothing, because no record says who reads the leave figures. What they decide with it is stated by nothing, because no record says what is decided with the leave figures. The period it covers is stated by leave and utilization, which activity 9.5.1.3 computes. What it says is stated by leave and utilization, which activity 9.5.1.3 computes. Its figures come from the time entry record and the people record. When it is due is stated by nothing, because it is worked out again each time it is read. Who stands behind it is stated by the element owners record. It starts when the time entry record is written. It reads the time entry and people records. It is held to the time policy record. The finance agent performs it. It computes leave and utilization."
export const e9_5_1_3: Element = {
  id: "9.5.1.3", level: 4, parent: E9_5_1,
  pcf_id: 10855,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.61), content: proposed("prepare", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: LeaveAndUtilization, words: "each person's paid and unpaid leave" }, {
    readers: proposed({ none: "no record says who reads the leave figures" }, TEMPLATE_DRAFT),
    decides: proposed({ none: "no record says what is decided with the leave figures" }, TEMPLATE_DRAFT),
    period: proposed({ computed: LeaveAndUtilizationComputation, from: E9_5_1_3 }, TEMPLATE_DRAFT),
    content: proposed({ computed: LeaveAndUtilizationComputation, from: E9_5_1_3 }, TEMPLATE_DRAFT),
    source: proposed([{ record: TimeEntry }, { record: People }], TEMPLATE_DRAFT),
    due: proposed({ none: "it is worked out again each time it is read" }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: ElementOwners }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LeaveAndUtilization, type: "computed", place: "inside", by: LeaveAndUtilizationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TimeEntry, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: TimePolicyControl, source: E9_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10856, name: "Monitor regular, overtime, and other hours"
// APQC PCF 8.0, element 10856, definition: "Observing the number of hours worked by an employees on daily basis. Track the number of hours worked by an employee, as well as the number of hours worked beyond normal working hour's according to company standards."
// Ours, printed from the slots below, name: "Run the controls on normal hours and overtime"
// Ours, printed from the slots below, definition: "Run the controls on normal hours and overtime, so that a mistake or a fraud in normal hours and overtime is stopped, or seen soon after. The risk it holds down is stated by the control record. What it checks or limits is stated by the policy record and the time entry record. It is performed by the control record. When it runs is stated by the control record. That it ran is shown by the time entry record. What follows when it fails is stated by nothing, because no record says what follows once hours are over the limit. It starts when a pay period ends or a person logs time. It reads the time entry and people records. It is held to the time policy record. The finance agent performs it. It writes the time entry record."
export const e9_5_1_4: Element = {
  id: "9.5.1.4", level: 4, parent: E9_5_1,
  pcf_id: 10856,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.5), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: TimeEntry, words: "normal hours and overtime" }, {
    risk: proposed({ record: Control }, TEMPLATE_DRAFT),
    check: proposed([{ record: Policy }, { record: TimeEntry }], TEMPLATE_DRAFT),
    by: proposed({ record: Control }, TEMPLATE_DRAFT),
    when: proposed({ record: Control }, TEMPLATE_DRAFT),
    evidence: proposed({ record: TimeEntry }, TEMPLATE_DRAFT),
    failed: proposed({ none: "no record says what follows once hours are over the limit" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TimeEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TimeEntry, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: TimePolicyControl, source: E9_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10857, name: "Analyze and report employee utilization"
// APQC PCF 8.0, element 10857, definition: "Monitoring the number of productive hours for employees."
// Ours, printed from the slots below, name: "Work out each metric of working time spent on productive work"
// Ours, printed from the slots below, definition: "Work out each metric of working time spent on productive work, so that how working time spent on productive work is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the time entry record, the service engagement record and the project record. It is worked out by the metric record. The latest reading is leave and utilization, which activity 9.5.1.5 computes. Later readings are compared with the metric reading record. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when the time entry record is written. It reads the time entry, people, service engagement and project records. It is held to the time policy record. The finance agent performs it. It computes leave and utilization."
export const e9_5_1_5: Element = {
  id: "9.5.1.5", level: 4, parent: E9_5_1,
  pcf_id: 10857,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.53), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: People, words: "working time spent on productive work" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed([{ record: TimeEntry }, { record: ServiceEngagement }, { record: Project }], TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ computed: LeaveAndUtilizationComputation, from: E9_5_1_5 }, TEMPLATE_DRAFT),
    baseline: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LeaveAndUtilization, type: "computed", place: "inside", by: LeaveAndUtilizationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TimeEntry, place: "inside" },
    { record: People, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: Project, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
