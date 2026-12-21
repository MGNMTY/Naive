// Written by packages/naive/importers/record-type-modules.ts from the data model and market-study.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { MarketStudy as Record } from "./records.d.ts";

/** One piece of research into a market: the question it set out to answer, how it was done, what was found, the trends and counts it produced and what it cannot say. It is the record a market cell, a segment and a plan cite. */
export const MarketStudy = recordType<Record>()({
  id: "market-study",
  function: "marketing-and-sales",
  data: "transactional",
  route: "marketing/market-studies",
  paths: ["instance/**/marketing/market-studies/*.json"],
  schema: "market-study.schema.json",
});
export type MarketStudy = Record;
