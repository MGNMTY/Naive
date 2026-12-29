// Written by packages/naive/importers/record-type-modules.ts from the data model and it-calendar-entry.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ItCalendarEntry as Record } from "./records.d.ts";

/** At these hours one job runs on the business's systems, or its services may or may not be taken down or changed, and this is how often that comes back. */
export const ItCalendarEntry = recordType<Record>()({
  id: "it-calendar-entry",
  function: "it",
  data: "master",
  route: "it/calendar",
  paths: ["instance/**/it/calendar/*.json"],
  schema: "it-calendar-entry.schema.json",
  sourceRole: "of-record",
});
export type ItCalendarEntry = Record;
