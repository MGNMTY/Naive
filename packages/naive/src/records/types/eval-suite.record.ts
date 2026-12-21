// Written by packages/naive/importers/record-type-modules.ts from the data model and eval-suite.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { EvalSuite as Record } from "./records.d.ts";

export const EvalSuite = recordType<Record>()({
  id: "eval-suite",
  function: null,
  data: null,
  route: null,
  paths: [],
  schema: "eval-suite.schema.json",
});
export type EvalSuite = Record;
