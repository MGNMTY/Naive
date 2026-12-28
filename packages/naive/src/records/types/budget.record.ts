// Written by packages/naive/importers/record-type-modules.ts from the data model and budget.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Budget as Record } from "./records.d.ts";

/** A budget: planned revenue and spend by category and month, each line citing its source, and the opening cash it starts from (APQC 9.1.1). Runway is projected from it by projectRunway in packages/naive/src/engine/generators/budget.ts, never stored. Only the finance agent (finance-agent) or a person writes it (writer function). A person commits the budget, so its writes carry decision class spend-money and an agent's write is held as a draft for a person */
export const Budget = recordType<Record>()({
  id: "budget",
  function: "finance",
  data: "master",
  route: null,
  paths: ["instance/**/finance/budget/*.json"],
  schema: "budget.schema.json",
});
export type Budget = Record;
