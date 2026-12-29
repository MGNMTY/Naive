// Written by packages/naive/importers/record-type-modules.ts from the data model and recruiting-event.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { RecruitingEvent as Record } from "./records.d.ts";

/** One event held to meet people who might work here, such as a career fair, a day on campus, an information session or a refresher course: which openings it is for, whom it should reach that other ways miss, the day, place and cost, who is there for the business, what visitors are told and never asked, how many came, who calls them by when, and what the business learned from it. The people who left a name are held as relationships and never here. */
export const RecruitingEvent = recordType<Record>()({
  id: "recruiting-event",
  function: "human-capital",
  data: "transactional",
  route: "people/recruiting-events",
  paths: ["instance/**/people/recruiting-events/*.json"],
  schema: "recruiting-event.schema.json",
  sourceRole: "of-record",
});
export type RecruitingEvent = Record;
