// Written by packages/naive/importers/record-type-modules.ts from the data model and market-anatomy.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { MarketAnatomy as Record } from "./records.d.ts";

/** The Venture Anatomy Matrix's market sub-matrix (EE-157): one market a venture sells into, on standard dimensions (reachable buyers, deal size, sales cycle, buying roles and the rest), each cell known, estimated or unknown with its evidence and application time. Init writes markets/primary.json with every cell unknown */
export const MarketAnatomy = recordType<Record>()({
  id: "market-anatomy",
  function: "marketing-and-sales",
  data: "master",
  route: null,
  paths: ["instance/**/markets/*.json"],
  schema: "market-anatomy.schema.json",
});
export type MarketAnatomy = Record;
