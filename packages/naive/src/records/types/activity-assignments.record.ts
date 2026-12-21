// Written by packages/naive/importers/record-type-modules.ts from the data model and activity-assignments.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ActivityAssignments as Record } from "./records.d.ts";

/** Who performs each activity of the activity catalog in this venture, agent or person, and whether a person approves it first (EE-172). Written by merging a person's decided answer to an activity proposal; a function agent's brief carries them with the rule to follow (EE-173) */
export const ActivityAssignments = recordType<Record>()({
  id: "activity-assignments",
  function: null,
  data: "master",
  route: null,
  paths: ["instance/**/operations/activity-assignments.json"],
  schema: "activity-assignments.schema.json",
});
export type ActivityAssignments = Record;
