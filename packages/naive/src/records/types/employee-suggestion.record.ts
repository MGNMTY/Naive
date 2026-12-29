// Written by packages/naive/importers/record-type-modules.ts from the data model and employee-suggestion.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { EmployeeSuggestion as Record } from "./records.d.ts";

/** One idea or opinion from someone who works on the business, in their own words: what it is about, how it came in, whether it carries a name, and the answer the business gave. It is resolved once it is answered, so a suggestion nobody answered shows as open. */
export const EmployeeSuggestion = recordType<Record>()({
  id: "employee-suggestion",
  function: "human-capital",
  data: "transactional",
  route: "people/suggestions",
  paths: ["instance/**/people/suggestions/*.json"],
  schema: "employee-suggestion.schema.json",
  sourceRole: "of-record",
});
export type EmployeeSuggestion = Record;
