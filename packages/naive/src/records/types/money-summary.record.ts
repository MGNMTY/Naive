// Written by packages/naive/importers/record-type-modules.ts from the data model and money-summary.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { MoneySummary as Record } from "./records.d.ts";

/** Cash, monthly flows and runway, from the money source's last sync or written by the finance agent from the money accounts and the budget; versioned. A model reads it and the money accounts, and check-private keeps the transaction streams out of model inputs and releases (EE-070) */
export const MoneySummary = recordType<Record>()({
  id: "money-summary",
  function: "finance",
  data: "derived",
  route: null,
  paths: ["instance/**/money/_summary.json"],
  schema: "money-summary.schema.json",
});
export type MoneySummary = Record;
