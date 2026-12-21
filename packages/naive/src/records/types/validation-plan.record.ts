// Written by packages/naive/importers/record-type-modules.ts from the data model and validation-plan.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ValidationPlan as Record } from "./records.d.ts";

/** The assumptions not yet demonstrated, each with its test, the result that counts as passing and a date; the discovery gate's validation-plan item reads it (EE-156) */
export const ValidationPlan = recordType<Record>()({
  id: "validation-plan",
  function: "strategy",
  data: "master",
  route: null,
  paths: ["instance/**/validation/plan.json","instance/**/purpose/validation/plan.json"],
  schema: "validation-plan.schema.json",
});
export type ValidationPlan = Record;
