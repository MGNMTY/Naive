// Written by packages/naive/importers/record-type-modules.ts from the data model and job-requisition.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { JobRequisition as Record } from "./records.d.ts";

/** One seat the business wants a person to fill: why it is open and why an agent cannot do the work, the job and what it truly calls for, its grade, pay and dates, who opened it and who hires, the ways it is looked for and how candidates will be judged. A person approves it before it is posted, and it ends filled or closed with a reason. */
export const JobRequisition = recordType<Record>()({
  id: "job-requisition",
  function: "human-capital",
  data: "transactional",
  route: "people/requisitions",
  paths: ["instance/**/people/requisitions/*.json"],
  schema: "job-requisition.schema.json",
  sourceRole: "of-record",
});
export type JobRequisition = Record;
