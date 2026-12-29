// Written by packages/naive/importers/record-type-modules.ts from the data model and prioritization-model.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { PrioritizationModel as Record } from "./records.d.ts";

/** The criteria initiatives are scored against: what each criterion means, how much it weighs, the lowest and highest score it can get and what a score on it means, and who set the weights. It is set before anything is scored, and every later scoring is read against it. How far a weight can move before the order changes is worked out on read and never kept here. */
export const PrioritizationModel = recordType<Record>()({
  id: "prioritization-model",
  function: "strategy",
  data: "reference",
  route: "strategy/prioritization-models",
  paths: ["instance/**/strategy/prioritization-models/*.json"],
  schema: "prioritization-model.schema.json",
  sourceRole: "of-record",
});
export type PrioritizationModel = Record;
