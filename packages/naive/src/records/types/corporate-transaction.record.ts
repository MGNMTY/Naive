// Written by packages/naive/importers/record-type-modules.ts from the data model and corporate-transaction.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { CorporateTransaction as Record } from "./records.d.ts";

/** One deal that changes who owns what: buying or selling a business or a line of it, taking investment, merging, or changing the entity itself. It holds the shape of the deal, what diligence found, what the close is conditioned on and the dates it was signed and closed. */
export const CorporateTransaction = recordType<Record>()({
  id: "corporate-transaction",
  function: "strategy",
  data: "transactional",
  route: "strategy/corporate-transactions",
  paths: ["instance/**/strategy/corporate-transactions/*.json"],
  schema: "corporate-transaction.schema.json",
});
export type CorporateTransaction = Record;
