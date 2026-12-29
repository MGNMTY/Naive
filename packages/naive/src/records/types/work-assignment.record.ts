// Written by packages/naive/importers/record-type-modules.ts from the data model and work-assignment.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { WorkAssignment as Record } from "./records.d.ts";

/** One person's move to another place or post, or one stretch of work away from their usual post or country: why, from where to where and until when, what the work is to bring, how they were asked, what is done for their family and home, the papers that let them work there, what is paid and how it is taxed, who looks after them and what they come back to. */
export const WorkAssignment = recordType<Record>()({
  id: "work-assignment",
  function: "human-capital",
  data: "transactional",
  route: "people/work-assignments",
  paths: ["instance/**/people/work-assignments/*.json"],
  schema: "work-assignment.schema.json",
  sourceRole: "of-record",
});
export type WorkAssignment = Record;
