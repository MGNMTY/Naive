// Written by packages/naive/importers/record-type-modules.ts from the data model and relationship.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Relationship as Record } from "./records.d.ts";

/** One party in one role to the business: a customer, a lender, a candidate, a regulator, a journalist or a partner. The party record names them once; this says what they are to the business, why them, who looks after them, who speaks for them, how they were found and what each side gains. How well it is aligned is worked out from its evidence and stored nowhere. */
export const Relationship = recordType<Record>()({
  id: "relationship",
  function: null,
  data: "master",
  route: "business/relationships",
  paths: ["instance/**/business/relationships/*.json"],
  schema: "relationship.schema.json",
  sourceRole: "of-record",
});
export type Relationship = Record;
