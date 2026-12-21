// Written by packages/naive/importers/record-type-modules.ts from the data model and expense-claim.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ExpenseClaim as Record } from "./records.d.ts";

/** One person's claim for costs they paid, or one period of company card lines to account for: each line with its date, its receipt and the account it is coded to. It names the person by people id and the card by money account id, and never a card number. */
export const ExpenseClaim = recordType<Record>()({
  id: "expense-claim",
  function: "finance",
  data: "transactional",
  route: "finance/expenses",
  paths: ["instance/**/finance/expenses/*.json"],
  schema: "expense-claim.schema.json",
});
export type ExpenseClaim = Record;
