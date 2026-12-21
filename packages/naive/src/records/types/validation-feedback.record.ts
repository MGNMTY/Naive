// Written by packages/naive/importers/record-type-modules.ts from the data model and validation-feedback.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ValidationFeedback as Record } from "./records.d.ts";

/** A tester's answers at one checkpoint, with where the feedback was routed and how (Jev or the fallback, packages/naive/src/engine/feedback-route.ts). */
export const ValidationFeedback = recordType<Record>()({
  id: "validation-feedback",
  function: "strategy",
  data: "transactional",
  route: null,
  paths: ["instance/**/validation/feedback/*.json"],
  schema: "validation-feedback.schema.json",
});
export type ValidationFeedback = Record;
