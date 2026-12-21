// Written by packages/naive/importers/record-type-modules.ts from the data model and eval-plan.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { EvalPlan as Record } from "./records.d.ts";

/** A frozen version of how one recipe is scored, <pattern>.plan.json beside it: as-of points per window (training, dev, holdout), horizon and gap, read cut, weights, min_gain and the budgets of dev evaluations and holdout checks, addressed by its sha. A person makes it with naive recipes plan, which freezes its eval set at <venture>/_eval/<sha>/ */
export const EvalPlan = recordType<Record>()({
  id: "eval-plan",
  function: null,
  data: "reference",
  route: null,
  paths: ["instance/**/**/*.plan.json"],
  schema: "eval-plan.schema.json",
});
export type EvalPlan = Record;
