// Written by packages/naive/importers/record-type-modules.ts from the data model and financial-statement.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { FinancialStatement as Record } from "./records.d.ts";

/** One statement for one period: the balance sheet, the profit or loss, the cash flow or the changes in equity, with its figures, its basis and the currency it is presented in. A statement translated into another currency names the rate it was translated at and the statement it came from. */
export const FinancialStatement = recordType<Record>()({
  id: "financial-statement",
  function: "finance",
  data: "transactional",
  route: "finance/statements",
  paths: ["instance/**/finance/statements/*.json"],
  schema: "financial-statement.schema.json",
});
export type FinancialStatement = Record;
