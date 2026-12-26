// Written by packages/naive/importers/record-type-modules.ts from the data model and survey.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Survey as Record } from "./records.d.ts";

/** One survey the business runs among its customers or its own people: what it asks, who it goes to, when it is open and the score it reports. */
export const Survey = recordType<Record>()({
  id: "survey",
  function: "customer-service",
  data: "transactional",
  route: "support/surveys",
  paths: ["instance/**/support/surveys/*.json"],
  schema: "survey.schema.json",
});
export type Survey = Record;
