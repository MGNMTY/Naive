// Written by packages/naive/importers/record-type-modules.ts from the data model and quote.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Quote as Record } from "./records.d.ts";

/** One priced offer between the business and another party: issued when the business quotes a buyer, received when a seller quotes the business, requested when the business asks for a quote. Issuing one is a person's decision, because it is an offer the business can be held to. */
export const Quote = recordType<Record>()({
  id: "quote",
  function: "marketing-and-sales",
  data: "transactional",
  route: "sales/quotes",
  paths: ["instance/**/sales/quotes/*.json"],
  schema: "quote.schema.json",
});
export type Quote = Record;
