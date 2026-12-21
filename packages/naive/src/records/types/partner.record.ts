// Written by packages/naive/importers/record-type-modules.ts from the data model and partner.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Partner as Record } from "./records.d.ts";

/** One outside organization the business keeps a standing relationship with, and the role it plays: a partner or alliance, an analyst, a publication or outlet, a government body, a standards body, a trade group or a community. The organization itself is a party record; this says what it is to the business, who holds the relationship, what it costs and when it is next up for renewal. */
export const Partner = recordType<Record>()({
  id: "partner",
  function: "external-relationships",
  data: "master",
  route: "relationships/partners",
  paths: ["instance/**/relationships/partners/*.json"],
  schema: "partner.schema.json",
});
export type Partner = Record;
