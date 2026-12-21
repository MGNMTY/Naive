// Written by packages/naive/importers/record-type-modules.ts from the data model and function-decisions.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { FunctionDecisions as Record } from "./records.d.ts";

/** A function's decision matrix: decide, recommend or escalate for each decision class its work raises. Never loosens a one-way door or a never-redelegated class */
export const FunctionDecisions = recordType<Record>()({
  id: "function-decisions",
  function: "capabilities",
  data: null,
  route: null,
  paths: [],
  schema: "function-decisions.schema.json",
});
export type FunctionDecisions = Record;
