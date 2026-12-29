// Written by packages/naive/importers/record-type-modules.ts from the data model and matter-budget.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { MatterBudget as Record } from "./records.d.ts";

/** One version of the plan and budget an outside lawyer sent for one legal matter: how they mean to handle it, what each stage will cost and by when, and the rates and assumptions behind the figures. A person approves the version the work goes ahead on, and a newer version replaces it. */
export const MatterBudget = recordType<Record>()({
  id: "matter-budget",
  function: "external-relationships",
  data: "transactional",
  route: "relationships/matter-budgets",
  paths: ["instance/**/relationships/matter-budgets/*.json"],
  schema: "matter-budget.schema.json",
  sourceRole: "of-record",
});
export type MatterBudget = Record;
