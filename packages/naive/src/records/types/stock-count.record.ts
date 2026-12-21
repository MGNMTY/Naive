// Written by packages/naive/importers/record-type-modules.ts from the data model and stock-count.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { StockCount as Record } from "./records.d.ts";

/** One counting of one item at one place: what was counted, when, how many were found against how many the record held, and who counted. It is appended once and never edited; the item's position is corrected with the count named as its source. */
export const StockCount = recordType<Record>()({
  id: "stock-count",
  function: "supply-chain",
  data: "transactional",
  route: "supply-chain/stock-counts",
  paths: ["instance/**/supply-chain/stock-counts/*.json"],
  schema: "stock-count.schema.json",
});
export type StockCount = Record;
