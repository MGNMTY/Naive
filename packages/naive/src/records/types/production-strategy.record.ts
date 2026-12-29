// Written by packages/naive/importers/record-type-modules.ts from the data model and production-strategy.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ProductionStrategy as Record } from "./records.d.ts";

/** How one product line is made and reaches the customer: which goal wins when two clash, who makes, holds and delivers each product, how much can be made, the places it runs through and where that is weak, the route of each product, and how making follows demand. A person approves it. */
export const ProductionStrategy = recordType<Record>()({
  id: "production-strategy",
  function: "supply-chain",
  data: "master",
  route: "supply-chain/strategies",
  paths: ["instance/**/supply-chain/strategies/*.json"],
  schema: "production-strategy.schema.json",
  sourceRole: "of-record",
});
export type ProductionStrategy = Record;
