// Written by packages/naive/importers/record-type-modules.ts from the data model and people-program.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { PeopleProgram as Record } from "./records.d.ts";

/** One program the business runs for its people, or for people it hopes to hire: what it is for, whom it reaches, how somebody comes to be in it, what it gives and what that is worth, what it costs, who runs it and what each period showed. A right to leave is no program and stays in the pay plan. */
export const PeopleProgram = recordType<Record>()({
  id: "people-program",
  function: null,
  data: "master",
  route: "business/people-programs",
  paths: ["instance/**/business/people-programs/*.json"],
  schema: "people-program.schema.json",
  sourceRole: "of-record",
});
export type PeopleProgram = Record;
