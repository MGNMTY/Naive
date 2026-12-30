// Written by packages/naive/importers/record-type-modules.ts from the data model and contact-review.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ContactReview as Record } from "./records.d.ts";

/** One exchange with a customer that was listened to or read again: how it was picked, the mark for each question asked of it and why, what the worker was told and answered, and what it teaches. */
export const ContactReview = recordType<Record>()({
  id: "contact-review",
  function: "customer-service",
  data: "transactional",
  route: "support/contact-reviews",
  paths: ["instance/**/support/contact-reviews/*.json"],
  schema: "contact-review.schema.json",
  sourceRole: "of-record",
});
export type ContactReview = Record;
