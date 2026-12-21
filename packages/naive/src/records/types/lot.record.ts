// Written by packages/naive/importers/record-type-modules.ts from the data model and lot.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Lot as Record } from "./records.d.ts";

/** One batch of a product or material the business can name: its number as marked, how many units it holds, which orders and lots fed it, and where its units stand now. It is what a traceability question is answered from. */
export const Lot = recordType<Record>()({
  id: "lot",
  function: "supply-chain",
  data: "transactional",
  route: "supply-chain/lots",
  paths: ["instance/**/supply-chain/lots/*.json"],
  schema: "lot.schema.json",
});
export type Lot = Record;
