// Written by packages/naive/importers/record-type-modules.ts from the data model and function-workflow.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { FunctionWorkflow as Record } from "./records.d.ts";

/** Frozen copies kept only to test the observed runner (no function ships a workflow now; programs replace them). One recurring piece of a function's work: trigger, steps, the routes each writes, the decision classes it raises, and done criteria in the handoff's form */
export const FunctionWorkflow = recordType<Record>()({
  id: "function-workflow",
  function: "capabilities",
  data: null,
  route: null,
  paths: [],
  schema: "function-workflow.schema.json",
});
export type FunctionWorkflow = Record;
