// Written by packages/naive/importers/record-type-modules.ts from the data model and exercise.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Exercise as Record } from "./records.d.ts";

/** One run of a continuity plan or an emergency plan, planned against the plan's limits before anything is done: what it had to show, what it actually took, what was lost and which step failed. Anything touching live data, a customer or a production account is approved by a person first. */
export const Exercise = recordType<Record>()({
  id: "exercise",
  function: "risk-and-compliance",
  data: "transactional",
  route: "legal/exercises",
  paths: ["instance/**/legal/exercises/*.json"],
  schema: "exercise.schema.json",
});
export type Exercise = Record;
