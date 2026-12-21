// Written by packages/naive/importers/record-type-modules.ts from the data model and training-record.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { TrainingRecord as Record } from "./records.d.ts";

/** One dated statement that a person was trained on something and what it changed: the competency, what was done, the result of any test, and the certificate expiry where the work may not lawfully be done without one. It is appended once and never moved. */
export const TrainingRecord = recordType<Record>()({
  id: "training-record",
  function: "human-capital",
  data: "transactional",
  route: "people/training-records",
  paths: ["instance/**/people/training-records/*.json"],
  schema: "training-record.schema.json",
});
export type TrainingRecord = Record;
