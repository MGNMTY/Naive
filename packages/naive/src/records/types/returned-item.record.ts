// Written by packages/naive/importers/record-type-modules.ts from the data model and returned-item.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ReturnedItem as Record } from "./records.d.ts";

/** One unit that came back, from the day it arrived to where it ended up: which product, its serial number and lot, each look at it and what condition it was in. How many arrived is counted from these records. */
export const ReturnedItem = recordType<Record>()({
  id: "returned-item",
  function: "customer-service",
  data: "transactional",
  route: "support/returned-items",
  paths: ["instance/**/support/returned-items/*.json"],
  schema: "returned-item.schema.json",
  sourceRole: "of-record",
});
export type ReturnedItem = Record;
