// Written by packages/naive/importers/record-type-modules.ts from the data model and insurance-review.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { InsuranceReview as Record } from "./records.d.ts";

/** On this day, these policies would pay this much of these losses, and would not pay for that. It is one dated look. The next look is a new record that follows it. */
export const InsuranceReview = recordType<Record>()({
  id: "insurance-review",
  function: "risk-and-compliance",
  data: "transactional",
  route: "legal/insurance-reviews",
  paths: ["instance/**/legal/insurance-reviews/*.json"],
  schema: "insurance-review.schema.json",
  sourceRole: "of-record",
});
export type InsuranceReview = Record;
