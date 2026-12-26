// Written by packages/naive/importers/record-type-modules.ts from the data model and returned-item.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ReturnedItem as Record } from "./records.d.ts";

/** One unit of a product that came back, followed as a case from the day it arrived to where it ended up: which product and which serial or lot, what each look at it found, and where it went. A record is one unit, so how many arrived is counted. */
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
