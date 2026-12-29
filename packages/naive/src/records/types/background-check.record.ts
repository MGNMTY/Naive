// Written by packages/naive/importers/record-type-modules.ts from the data model and background-check.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { BackgroundCheck as Record } from "./records.d.ts";

/** One check into one candidate's background: the facts the job calls for and why, the notice given and the written yes, who did it and what they were assured, what was found and how it bears on the job, the copy sent before a no and what the person answered, and the day it must be destroyed. A person approves it before it is ordered. Reports and health facts are kept outside, and the record says where and who may read them. It is fulfilled last, once any no has been told and the report destroyed. */
export const BackgroundCheck = recordType<Record>()({
  id: "background-check",
  function: "human-capital",
  data: "transactional",
  route: "people/background-checks",
  paths: ["instance/**/people/background-checks/*.json"],
  schema: "background-check.schema.json",
  sourceRole: "of-record",
});
export type BackgroundCheck = Record;
