// Written by packages/naive/importers/record-type-modules.ts from the data model and shift-schedule.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ShiftSchedule as Record } from "./records.d.ts";

/** Who works when and where over one period: the shifts as dated intervals against a person or a role, the places the work is done from, and the labour rules the schedule has to satisfy. */
export const ShiftSchedule = recordType<Record>()({
  id: "shift-schedule",
  function: "human-capital",
  data: "transactional",
  route: "people/schedules",
  paths: ["instance/**/people/schedules/*.json"],
  schema: "shift-schedule.schema.json",
});
export type ShiftSchedule = Record;
