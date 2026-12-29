// Written by packages/naive/importers/record-type-modules.ts from the data model and legal-opinion.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { LegalOpinion as Record } from "./records.d.ts";

/** On this day, on these facts and these laws, this lawyer or adviser answered this legal question so. It is one answer, given on one day and never edited. A later answer is a new record that replaces it. */
export const LegalOpinion = recordType<Record>()({
  id: "legal-opinion",
  function: null,
  data: "transactional",
  route: "legal/legal-opinions",
  paths: ["instance/**/legal/legal-opinions/*.json"],
  schema: "legal-opinion.schema.json",
  sourceRole: "of-record",
});
export type LegalOpinion = Record;
