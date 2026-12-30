// Written by packages/naive/importers/record-type-modules.ts from the data model and process-improvement.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ProcessImprovement as Record } from "./records.d.ts";

/** One improvement of one process, from the first sight of the chance to the proof: what is not good enough, what is done differently, each small trial of it, the metric that shows whether it worked, and why it was kept or put back. A project carries the work when it is too big for daily work. */
export const ProcessImprovement = recordType<Record>()({
  id: "process-improvement",
  function: "capabilities",
  data: "transactional",
  route: "capabilities/process-improvements",
  paths: ["instance/**/capabilities/process-improvements/*.json"],
  schema: "process-improvement.schema.json",
  sourceRole: "of-record",
});
export type ProcessImprovement = Record;
