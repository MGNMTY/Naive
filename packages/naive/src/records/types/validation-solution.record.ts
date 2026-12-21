// Written by packages/naive/importers/record-type-modules.ts from the data model and validation-solution.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ValidationSolution as Record } from "./records.d.ts";

/** Validation sub-score: how it solves the problem and the evidence people choose it (EE-026) */
export const ValidationSolution = recordType<Record>()({
  id: "validation-solution",
  function: "strategy",
  data: "master",
  route: null,
  paths: ["instance/**/validation/solution.json","instance/**/purpose/validation/solution.json"],
  schema: "validation-solution.schema.json",
});
export type ValidationSolution = Record;
