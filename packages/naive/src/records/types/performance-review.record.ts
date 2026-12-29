// Written by packages/naive/importers/record-type-modules.ts from the data model and performance-review.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { PerformanceReview as Record } from "./records.d.ts";

/** One person's work over one period: the objectives they and their manager agreed on, what they did against each with examples, how both see it, what follows from it and what the person answered. A person signs it; a correction is a new review that replaces it, so what was said first stays readable. */
export const PerformanceReview = recordType<Record>()({
  id: "performance-review",
  function: "human-capital",
  data: "transactional",
  route: "people/performance-reviews",
  paths: ["instance/**/people/performance-reviews/*.json"],
  schema: "performance-review.schema.json",
  sourceRole: "of-record",
});
export type PerformanceReview = Record;
