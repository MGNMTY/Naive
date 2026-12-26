// Written by packages/naive/importers/record-type-modules.ts from the data model and survey-response.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { SurveyResponse as Record } from "./records.d.ts";

/** One person's answers to one survey, a customer's or one of the business's own people's, dated, with the case or customer it came from. It is appended once and never edited; a score is computed from the responses on each read. */
export const SurveyResponse = recordType<Record>()({
  id: "survey-response",
  function: "customer-service",
  data: "transactional",
  route: "support/survey-responses",
  paths: ["instance/**/support/survey-responses/*.json"],
  schema: "survey-response.schema.json",
});
export type SurveyResponse = Record;
