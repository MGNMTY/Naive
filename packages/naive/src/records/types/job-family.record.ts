// Written by packages/naive/importers/record-type-modules.ts from the data model and job-family.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { JobFamily as Record } from "./records.d.ts";

/** One group of jobs that call for like skills, kept so they are compared, paid and planned together: what its jobs share, which jobs and teams are in it, the steps from its first job to its last, what it is used for and whether its equal jobs were found to be paid alike. Every job sits in one family at one step. What each step pays is in the compensation plan, not here. */
export const JobFamily = recordType<Record>()({
  id: "job-family",
  function: "human-capital",
  data: "master",
  route: "people/job-families",
  paths: ["instance/**/people/job-families/*.json"],
  schema: "job-family.schema.json",
  sourceRole: "of-record",
});
export type JobFamily = Record;
