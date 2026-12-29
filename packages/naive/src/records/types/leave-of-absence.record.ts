// Written by packages/naive/importers/record-type-modules.ts from the data model and leave-of-absence.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { LeaveOfAbsence as Record } from "./records.d.ts";

/** One leave one person takes from their job while they stay an employee: the kind of leave, whether it is paid, the right it rests on, what they were told and when, the days away, what they keep, who does their work and how they come back. Only a broad kind of reason is held here; the detail stays outside the box. Vacation, holidays, sabbaticals and working from home are not leaves of absence. */
export const LeaveOfAbsence = recordType<Record>()({
  id: "leave-of-absence",
  function: "human-capital",
  data: "transactional",
  route: "people/leaves-of-absence",
  paths: ["instance/**/people/leaves-of-absence/*.json"],
  schema: "leave-of-absence.schema.json",
  sourceRole: "of-record",
});
export type LeaveOfAbsence = Record;
