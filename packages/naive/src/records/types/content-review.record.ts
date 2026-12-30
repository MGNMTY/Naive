// Written by packages/naive/importers/record-type-modules.ts from the data model and content-review.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ContentReview as Record } from "./records.d.ts";

/** One dated reading of one article by one reader or program: what was checked and against what, what should be put right, and the advice to use it, change it, merge it or retire it. It is never edited, and a second look is a second review. A person who says no to an article leaves one, with the reason in their own words. */
export const ContentReview = recordType<Record>()({
  id: "content-review",
  function: "capabilities",
  data: "transactional",
  route: "capabilities/content-reviews",
  paths: ["instance/**/capabilities/content-reviews/*.json"],
  schema: "content-review.schema.json",
  sourceRole: "of-record",
});
export type ContentReview = Record;
