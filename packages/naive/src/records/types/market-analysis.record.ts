// Written by packages/naive/importers/record-type-modules.ts from the data model and market-analysis.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { MarketAnalysis as Record } from "./records.d.ts";

/** The market the business sells into (EE-283): total, serviceable and obtainable market as anatomy cells with evidence, segments and trends (the industry is venture.json's) */
export const MarketAnalysis = recordType<Record>()({
  id: "market-analysis",
  function: "strategy",
  data: "master",
  route: null,
  paths: ["instance/**/strategy/market-analysis.json"],
  schema: "market-analysis.schema.json",
});
export type MarketAnalysis = Record;
