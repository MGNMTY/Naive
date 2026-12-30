// Written by packages/naive/importers/record-type-modules.ts from the data model and credit-review.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { CreditReview as Record } from "./records.d.ts";

/** One look at the credit of one customer, bank or other party: each outside report read, what changed and which change could be fraud, and the limit and terms advised. A person decides the limit, and the next look has a date. What they owe and how they paid is worked out from the bills and payments. */
export const CreditReview = recordType<Record>()({
  id: "credit-review",
  function: "finance",
  data: "transactional",
  route: "finance/credit-reviews",
  paths: ["instance/**/finance/credit-reviews/*.json"],
  schema: "credit-review.schema.json",
  sourceRole: "of-record",
});
export type CreditReview = Record;
