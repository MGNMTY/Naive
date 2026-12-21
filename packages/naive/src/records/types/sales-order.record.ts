// Written by packages/naive/importers/record-type-modules.ts from the data model and sales-order.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { SalesOrder as Record } from "./records.d.ts";

/** One order a customer placed and the business accepted: what was bought, for how much, when it is wanted and what happens next. Accepting one is a person's decision, because it is a contract to deliver. */
export const SalesOrder = recordType<Record>()({
  id: "sales-order",
  function: "marketing-and-sales",
  data: "transactional",
  route: "sales/orders",
  paths: ["instance/**/sales/orders/*.json"],
  schema: "sales-order.schema.json",
});
export type SalesOrder = Record;
