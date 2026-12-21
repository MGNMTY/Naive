// Written by packages/naive/importers/record-type-modules.ts from the data model and spec-gates.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { SpecGates as Record } from "./records.d.ts";

/** The specification gates and the staffing gate (EE-236): SAD's gate questions for 0A to 1B asked of Naive's own records, each answer naming the record type and field it is read from and each question no record type answers named as a hole, then the staffing plan a lead drafts as one decision once 1B is reached. Read by packages/naive/src/engine/spec-gates.ts and packages/naive/src/engine/staffing.ts */
export const SpecGates = recordType<Record>()({
  id: "spec-gates",
  function: "strategy",
  data: null,
  route: null,
  paths: [],
  schema: "spec-gates.schema.json",
});
export type SpecGates = Record;
