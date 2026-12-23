// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_5_4, E7_7, E7_7_6 } from "./handles.ts";
import { E9_3_2, E9_5_2, E9_5_3 } from "../../finance/pcf/handles.ts";
import { PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { InformationTemplate, ScheduleTemplate } from "../../metamodel/head-nouns.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { Role } from "../../../records/types/role.record.ts";
import { ShiftSchedule } from "../../../records/types/shift-schedule.record.ts";
import { Timesheet } from "../../../records/types/timesheet.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const HoursWorkedComputation = owed("hours-worked", "computation", "a computation with no module yet");
const PayDueComputation = owed("pay-due", "computation", "a computation with no module yet");
const HoursWorked = owed("hours-worked", "record-type", "a derived record type with no module yet");
const HumanCapitalAgent = owed("human-capital-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const HoursSubmitted = owed("hours-submitted", "trigger", "an event with no module yet", "a person submits hours");
const PeriodStarted = owed("period-started", "trigger", "a schedule with no module yet", "a period starts");

// APQC PCF 8.0, element 10527, name: "Develop and manage time and attendance systems"
// APQC PCF 8.0, element 10527, definition: "Developing and maintaining systems for managing the time and attendance of employees. Routinely upgrade the process and systems that track when employees start and stop work, the department where the work is performed, attendance in addition to tracking meals and breaks, the type of work performed, and the number of items produced."
// Ours, printed from the slots below, name: "Keep the information about the hours people work"
// Ours, printed from the slots below, definition: "Keep the information about the hours people work, so that anyone who may see it can rely on what is on record about the hours people work. What it says is stated by the timesheet record. Where it comes from is stated by the timesheet record. What it is used for is stated by pay due, which process 7.5.4 computes and hours worked, which process 7.7.6 computes. That it is right is shown by the timesheet record. Who may see and change it is stated by the permission record. How long it is kept is stated by the obligation record. Its other object is the schedule for people's shifts, so that everyone and everything people's shifts needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the shift schedule record. When each item starts and ends is stated by the shift schedule record. Who and what each item needs is stated by the shift schedule record. What must come before what is stated by nothing, because no record says which shift must come before another. What gives way when two collide is stated by the shift schedule record. An item is moved only by the decision rights record. It starts when a period starts or a person submits hours. It reads the people, obligation, connection and role records. It is held to the decision rights record. The human capital agent performs it. It writes the timesheet and shift schedule records. It computes hours worked."
export const e7_7_6: Element = {
  id: "7.7.6", level: 3, parent: E7_7,
  pcf_id: 10527,
  verb: { generic: proposed("preserve", TEMPLATE_DRAFT), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Timesheet, words: "the hours people work" }, {
    holds: proposed({ record: Timesheet }, TEMPLATE_DRAFT),
    source: proposed({ record: Timesheet }, TEMPLATE_DRAFT),
    used_for: proposed([{ computed: PayDueComputation, from: E7_5_4 }, { computed: HoursWorkedComputation, from: E7_7_6 }], TEMPLATE_DRAFT),
    correct: proposed({ record: Timesheet }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ record: Obligation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ScheduleTemplate, { of: ShiftSchedule, words: "people's shifts" }, {
      items: proposed({ record: ShiftSchedule }, TEMPLATE_DRAFT),
      times: proposed({ record: ShiftSchedule }, TEMPLATE_DRAFT),
      uses: proposed({ record: ShiftSchedule }, TEMPLATE_DRAFT),
      order: proposed({ none: "no record says which shift must come before another" }, TEMPLATE_DRAFT),
      clash: proposed({ record: ShiftSchedule }, TEMPLATE_DRAFT),
      changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Timesheet, type: "stored", place: "inside" },
    { record: ShiftSchedule, type: "stored", place: "inside" },
    { record: HoursWorked, type: "computed", place: "inside", by: HoursWorkedComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Role, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: PeriodStarted },
    { kind: "event", ref: HoursSubmitted },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_3_2,"kind":"input"},{"to":E9_5_2,"kind":"input"},{"to":E9_5_3,"kind":"input"},{"to":E7_5_4,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
