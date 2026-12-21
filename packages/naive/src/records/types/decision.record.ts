// Written by packages/naive/importers/record-type-modules.ts from the data model and decision.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Decision as Record } from "./records.d.ts";

/** A decision log. The schema's own is one file per id under docs/decisions/, composed when it is read, so the log is not stored as one file. A venture keeps its own log under its knowledge layer */
export const Decision = recordType<Record>()({
  id: "decision",
  function: null,
  data: null,
  route: null,
  paths: [],
  schema: "decision.schema.json",
  sourceRole: "of-record",
});
export type Decision = Record;
