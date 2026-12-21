// Written by packages/naive/importers/record-type-modules.ts from the data model and procurement-plan.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ProcurementPlan as Record } from "./records.d.ts";

/** One plan for a category of spend, for the materials a period needs, or for where stock is held and how it moves: what it covers, what it costs a year, the suppliers in scope, the approach and what it is meant to save. */
export const ProcurementPlan = recordType<Record>()({
  id: "procurement-plan",
  function: "supply-chain",
  data: "transactional",
  route: "supply-chain/procurement-plans",
  paths: ["instance/**/supply-chain/procurement-plans/*.json"],
  schema: "procurement-plan.schema.json",
});
export type ProcurementPlan = Record;
