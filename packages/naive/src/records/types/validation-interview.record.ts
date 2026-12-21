// Written by packages/naive/importers/record-type-modules.ts from the data model and validation-interview.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ValidationInterview as Record } from "./records.d.ts";

/** One problem interview in the validation study: an anonymised person, consent, the transcript's raw source, bottlenecks, current solutions, the chosen problem, a prediction with Naive and without, and the follow-up that checks it. Names stay in _private. */
export const ValidationInterview = recordType<Record>()({
  id: "validation-interview",
  function: "strategy",
  data: "transactional",
  route: null,
  paths: ["instance/**/validation/interviews/*.json"],
  schema: "validation-interview.schema.json",
});
export type ValidationInterview = Record;
