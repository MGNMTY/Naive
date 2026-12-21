// Written by packages/naive/importers/record-type-modules.ts from the data model and exchange-rate.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ExchangeRate as Record } from "./records.d.ts";

/** One rate between two currencies on one date, with where it came from and what it is used for: a spot rate for a conversion, a closing rate for a balance, an average rate for a period. It is appended once and never edited, so a conversion or a translation can always be read back at the rate it actually used, and a currency exposure is computed from the rates rather than stored. */
export const ExchangeRate = recordType<Record>()({
  id: "exchange-rate",
  function: "finance",
  data: "transactional",
  route: "finance/exchange-rates",
  paths: ["instance/**/finance/exchange-rates/*.json"],
  schema: "exchange-rate.schema.json",
});
export type ExchangeRate = Record;
