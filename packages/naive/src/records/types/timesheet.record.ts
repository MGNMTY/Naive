// Written by packages/naive/importers/record-type-modules.ts from the data model and timesheet.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Timesheet as Record } from "./records.d.ts";

/** One person's hours over one period, entry by entry, with what each was for and whether it is billable. It is submitted, approved by a named person and only then read as the hours worked, because payroll and customer billing both read it. */
export const Timesheet = recordType<Record>()({
  id: "timesheet",
  function: "human-capital",
  data: "transactional",
  route: "people/timesheets",
  paths: ["instance/**/people/timesheets/*.json"],
  schema: "timesheet.schema.json",
});
export type Timesheet = Record;
