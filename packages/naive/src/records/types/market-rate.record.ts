// Written by packages/naive/importers/record-type-modules.ts from the data model and market-rate.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { MarketRate as Record } from "./records.d.ts";

/** One price of money on one day for one length of time, such as a three month interest rate or the price today of changing dollars into euros in six months, as its published source gave it. The source, such as a central bank or a market data service, is the authority on it, so only its connection's report writes this record. It is appended once and never edited. When the source corrects a figure, a second record names the first. A plain exchange rate for a conversion is an exchange rate record. */
export const MarketRate = recordType<Record>()({
  id: "market-rate",
  function: "finance",
  data: "transactional",
  route: "finance/market-rates",
  paths: ["instance/**/finance/market-rates/*.json"],
  schema: "market-rate.schema.json",
  sourceRole: "mirrored",
});
export type MarketRate = Record;
