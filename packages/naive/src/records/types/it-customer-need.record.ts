// Written by packages/naive/importers/record-type-modules.ts from the data model and it-customer-need.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ItCustomerNeed as Record } from "./records.d.ts";

/** One group of the business's own people or agents needs something of its systems that it does not get today. */
export const ItCustomerNeed = recordType<Record>()({
  id: "it-customer-need",
  function: "it",
  data: "transactional",
  route: "it/needs",
  paths: ["instance/**/it/needs/*.json"],
  schema: "it-customer-need.schema.json",
  sourceRole: "of-record",
});
export type ItCustomerNeed = Record;
