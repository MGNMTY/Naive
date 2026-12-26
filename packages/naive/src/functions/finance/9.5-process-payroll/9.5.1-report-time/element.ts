import { E13_1_4, E13_7_3, E13_8_10, E13_8_5, E13_8_6 } from "../../../capabilities/handles.ts";
import { E12_4_4 } from "../../../external-relationships/handles.ts";
import { E9, E9_1_3, E9_5, E9_5_1_3, E9_5_2 } from "../../handles.ts";
import { E7_1_2, E7_5_4, E7_7_1, E7_7_4, E7_7_5, E7_7_7, E7_7_8 } from "../../../human-capital/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { InformationTemplate } from "../../../metamodel/head-nouns.ts";
import { PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { FinanceAgent, LeaveAndUtilization, LeaveAndUtilizationComputation, PayPeriodEnded, TimePolicyControl } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { PayRun } from "../../../../records/types/pay-run.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Permission } from "../../../../records/types/permission.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ServiceEngagement } from "../../../../records/types/service-engagement.record.ts";
import { Timesheet } from "../../../../records/types/timesheet.record.ts";
import { ShiftSchedule } from "../../../../records/types/shift-schedule.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";

const TimeLogged = owed("time-logged", "trigger", "an event with no module yet", "a person logs time");

// APQC PCF 8.0, element 10753, name: "Report time"
// APQC PCF 8.0, element 10753, definition: "Recording the reporting time of employees on-site. Track working days, salary calculations, holidays taken, number of hours spend in the office, billing hours, etc."
// Ours, printed from the slots below, name: "Keep the information about the hours people work and the leave they take"
// Ours, printed from the slots below, definition: "Keep the information about the hours people work and the leave they take, so that anyone who may see it can rely on what is on record about the hours people work and the leave they take. What it says is stated by the timesheet record and leave and utilization, which activity 9.5.1.3 computes. Where it comes from is stated by the timesheet record and the people record. What it is used for is stated by the pay run record and the invoice record. That it is right is shown by the timesheet record. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because no record says how long hours and leave are kept. It starts when a pay period ends or a person logs time. It reads the people, service engagement, project, timesheet, shift schedule and metric records. It is held to the time policy record. The finance agent performs it. It writes the timesheet and policy records. It computes leave and utilization."
export const e9_5_1: Element = {
  id: "9.5.1", level: 3, parent: E9_5,
  pcf_id: 10753,
  verb: { generic: proposed("preserve", TEMPLATE_DRAFT), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Timesheet, words: "the hours people work and the leave they take" }, {
    holds: proposed([{ record: Timesheet }, { computed: LeaveAndUtilizationComputation, from: E9_5_1_3 }], TEMPLATE_DRAFT),
    source: proposed([{ record: Timesheet }, { record: People }], TEMPLATE_DRAFT),
    used_for: proposed([{ record: PayRun }, { record: Invoice }], TEMPLATE_DRAFT),
    correct: proposed({ record: Timesheet }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long hours and leave are kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Timesheet, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: LeaveAndUtilization, type: "computed", place: "inside", by: LeaveAndUtilizationComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: Project, place: "inside" },
    { record: Timesheet, place: "inside" },
    { record: ShiftSchedule, place: "inside" },
    { record: Metric, place: "inside" },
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
