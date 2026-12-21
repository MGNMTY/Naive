// Written by packages/naive/importers/record-type-modules.ts from the data model and experiment.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Experiment as Record } from "./records.d.ts";

/** A recipe's experiment log, <pattern>.experiments.jsonl beside it: one line per write of the recipe (keep, discard or fail, with the dev score and its standard error) and one per holdout check (pass or fail), hash-chained like provenance and written by the evaluator only. A plan's spent budget is counted from it */
export const Experiment = recordType<Record>()({
  id: "experiment",
  function: null,
  data: "transactional",
  route: null,
  paths: ["instance/**/**/*.experiments.jsonl"],
  schema: "experiment.schema.json",
});
export type Experiment = Record;
