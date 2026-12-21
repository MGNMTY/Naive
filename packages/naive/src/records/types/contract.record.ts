// Written by packages/naive/importers/record-type-modules.ts from the data model and contract.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Contract as Record } from "./records.d.ts";

/** One signed agreement between the business and someone outside: a service contract, a supply agreement, an employment agreement, a licence, a loan or a partnership. Its terms are held one by one, so a covenant or a promise can be read, dated and handed to the function that must meet it. */
export const Contract = recordType<Record>()({
  id: "contract",
  function: "external-relationships",
  data: "transactional",
  route: "relationships/contracts",
  paths: ["instance/**/relationships/contracts/*.json"],
  schema: "contract.schema.json",
});
export type Contract = Record;
