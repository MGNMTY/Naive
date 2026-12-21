// Written by packages/naive/importers/record-type-modules.ts from the data model and function-module.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { FunctionModule as Record } from "./records.d.ts";

/** A function module's manifest: its purpose, intake workflow, the telos measure kinds it moves and the capability clusters it relies on. Records owned, lead and write reach are derived, not held here */
export const FunctionModule = recordType<Record>()({
  id: "function-module",
  function: "capabilities",
  data: null,
  route: null,
  paths: [],
  schema: "function-module.schema.json",
});
export type FunctionModule = Record;
