// Written by packages/naive/importers/record-type-modules.ts from the data model and variance-explanation.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { VarianceExplanation as Record } from "./records.d.ts";

/** Why one figure is off the budget, the forecast or a planned cost: which figure and period, what caused it in the words of whoever answers for it, and whether the work or the plan changes because of it. How far off it is, is worked out from the records it compares. */
export const VarianceExplanation = recordType<Record>()({
  id: "variance-explanation",
  function: "finance",
  data: "transactional",
  route: "finance/variance-explanations",
  paths: ["instance/**/finance/variance-explanations/*.json"],
  schema: "variance-explanation.schema.json",
  sourceRole: "of-record",
});
export type VarianceExplanation = Record;
