// Written by packages/naive/importers/record-type-modules.ts from the data model and production-order.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ProductionOrder as Record } from "./records.d.ts";

/** One batch the business makes: the product, the bill it is built to, how many were asked for, when it ran, the lot it produced and how many units came out good. */
export const ProductionOrder = recordType<Record>()({
  id: "production-order",
  function: "supply-chain",
  data: "transactional",
  route: "supply-chain/production-orders",
  paths: ["instance/**/supply-chain/production-orders/*.json"],
  schema: "production-order.schema.json",
});
export type ProductionOrder = Record;
