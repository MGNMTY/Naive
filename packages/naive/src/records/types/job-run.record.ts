// Written by packages/naive/importers/record-type-modules.ts from the data model and job-run.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { JobRun as Record } from "./records.d.ts";

/** One job that was due at this hour ran and ended this way, or never started. */
export const JobRun = recordType<Record>()({
  id: "job-run",
  function: "it",
  data: "transactional",
  route: "it/job-runs",
  paths: ["instance/**/it/job-runs/*.json"],
  schema: "job-run.schema.json",
  sourceRole: "of-record",
});
export type JobRun = Record;
