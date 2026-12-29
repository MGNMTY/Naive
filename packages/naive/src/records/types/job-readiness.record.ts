// Written by packages/naive/importers/record-type-modules.ts from the data model and job-readiness.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { JobReadiness as Record } from "./records.d.ts";

/** One look at whether one building or repair job can start: what it needs and whether each thing is on the spot, what each person showed that they are trained and licensed for, whether each tool and machine was found safe, and who said the job may start. It is written once. A later look at the same job is a new record. */
export const JobReadiness = recordType<Record>()({
  id: "job-readiness",
  function: "assets",
  data: "transactional",
  route: "assets/job-readiness-checks",
  paths: ["instance/**/assets/job-readiness-checks/*.json"],
  schema: "job-readiness.schema.json",
  sourceRole: "of-record",
});
export type JobReadiness = Record;
