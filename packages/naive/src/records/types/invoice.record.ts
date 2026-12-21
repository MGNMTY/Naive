// Written by packages/naive/importers/record-type-modules.ts from the data model and invoice.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Invoice as Record } from "./records.d.ts";

/** One invoice the business issued to a customer or one bill it received from a supplier: its lines, its tax, what is payable and when. What is still owed on it is read from the payments against it, so a receivable is derived and never stored, and a payment plan is the installments it is due in. */
export const Invoice = recordType<Record>()({
  id: "invoice",
  function: "finance",
  data: "transactional",
  route: "finance/invoices",
  paths: ["instance/**/finance/invoices/*.json"],
  schema: "invoice.schema.json",
});
export type Invoice = Record;
