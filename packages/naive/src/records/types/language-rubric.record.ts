// Written by packages/naive/importers/record-type-modules.ts from the data model and language-rubric.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { LanguageRubric as Record } from "./records.d.ts";

/** The rubric for judging which programming language fits a system (EE-189): criteria with a question, why, a 0 to 4 scale and a default weight that is an unvalidated prior, gates that rule a candidate out, and Naive's own choices as worked examples. packages/naive/src/engine/language-rubric.ts ranks candidates; a person decides */
export const LanguageRubric = recordType<Record>()({
  id: "language-rubric",
  function: "it",
  data: null,
  route: null,
  paths: [],
  schema: "language-rubric.schema.json",
});
export type LanguageRubric = Record;
