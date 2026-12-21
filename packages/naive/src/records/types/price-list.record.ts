// Written by packages/naive/importers/record-type-modules.ts from the data model and price-list.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { PriceList as Record } from "./records.d.ts";

/** The prices the business offers, as a catalogue of lines valid over a period: what each item costs, what a bundle holds, which discounts are allowed and the rule for changing a price. Approving one is a person's decision, because it sets what the business will charge. */
export const PriceList = recordType<Record>()({
  id: "price-list",
  function: "marketing-and-sales",
  data: "master",
  route: "sales/price-lists",
  paths: ["instance/**/sales/price-lists/*.json"],
  schema: "price-list.schema.json",
});
export type PriceList = Record;
