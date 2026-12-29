// Written by packages/naive/importers/record-type-modules.ts from the data model and cost-estimate.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { CostEstimate as Record } from "./records.d.ts";

/** One estimate of what a building, a fit-out or another large piece of work will cost, from the design to the day it opens and over the years after. Each cost is one line with where its figure comes from, and the estimate says what it takes for granted, how far it could run over, where the money comes from and whether the work can be done for it. The purchases the business plans to make are lines of the maintenance plan, and the price of taking one place is on its property option. */
export const CostEstimate = recordType<Record>()({
  id: "cost-estimate",
  function: "assets",
  data: "transactional",
  route: "assets/cost-estimates",
  paths: ["instance/**/assets/cost-estimates/*.json"],
  schema: "cost-estimate.schema.json",
  sourceRole: "of-record",
});
export type CostEstimate = Record;
