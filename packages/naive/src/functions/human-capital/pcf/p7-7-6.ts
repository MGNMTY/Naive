// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_5_4, E7_7 } from "./handles.ts";
import { E9_3_2, E9_5_2, E9_5_3 } from "../../finance/pcf/handles.ts";
import { NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { HoursWorkedComputation } from "../../metamodel/owed-computations.ts";
import { HoursWorked } from "../../metamodel/owed-records.ts";
import { HumanCapitalAgent } from "../../metamodel/owed-roles.ts";
import { HoursSubmitted, PeriodStarted } from "../../metamodel/owed-triggers.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Role } from "../../../records/types/role.record.ts";
import { ShiftSchedule } from "../../../records/types/shift-schedule.record.ts";
import { Timesheet } from "../../../records/types/timesheet.record.ts";

// APQC PCF 8.0, element 10527, name: "Develop and manage time and attendance systems"
// APQC PCF 8.0, element 10527, definition: "Developing and maintaining systems for managing the time and attendance of employees. Routinely upgrade the process and systems that track when employees start and stop work, the department where the work is performed, attendance in addition to tracking meals and breaks, the type of work performed, and the number of items produced."
export const e7_7_6: Element = {
  id: "7.7.6", level: 3, parent: E7_7,
  pcf_id: 10527,
  verb: { generic: hole("not derived yet"), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E9_3_2,"kind":"input"},{"to":E9_5_2,"kind":"input"},{"to":E9_5_3,"kind":"input"},{"to":E7_5_4,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
