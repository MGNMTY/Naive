// Written by packages/naive/importers/record-type-modules.ts from the data model and partner-course.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { PartnerCourse as Record } from "./records.d.ts";

/** One course the business gives to people at its sales partners: the topics they are to learn, which of them are required, what a person must show to have finished, the sessions it was given in and who finished. Each session is an interaction, which holds its day, its place, who held it, who came and what was handed out. */
export const PartnerCourse = recordType<Record>()({
  id: "partner-course",
  function: "marketing-and-sales",
  data: "transactional",
  route: "sales/partner-courses",
  paths: ["instance/**/sales/partner-courses/*.json"],
  schema: "partner-course.schema.json",
  sourceRole: "of-record",
});
export type PartnerCourse = Record;
