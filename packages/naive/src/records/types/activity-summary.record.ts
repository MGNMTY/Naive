// Written by packages/naive/importers/record-type-modules.ts from the data model and activity-summary.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ActivitySummary as Record } from "./records.d.ts";

/** Days since last touch and the streak, for the docket; a long silence is a gentle nudge (naive activity --write) */
export const ActivitySummary = recordType<Record>()({
  id: "activity-summary",
  function: "service-delivery",
  data: "derived",
  route: null,
  paths: ["instance/**/operations/activity/_summary.json"],
  schema: "activity-summary.schema.json",
});
export type ActivitySummary = Record;
