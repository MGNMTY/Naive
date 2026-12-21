// Written by packages/naive/importers/record-type-modules.ts from the data model and return-authorisation.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ReturnAuthorisation as Record } from "./records.d.ts";

/** One customer's request to return goods, authorised or refused by the business, then received and refunded or replaced. */
export const ReturnAuthorisation = recordType<Record>()({
  id: "return-authorisation",
  function: "customer-service",
  data: "transactional",
  route: "support/returns",
  paths: ["instance/**/support/returns/*.json"],
  schema: "return-authorisation.schema.json",
});
export type ReturnAuthorisation = Record;
