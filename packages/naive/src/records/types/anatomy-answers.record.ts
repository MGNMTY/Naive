// Written by packages/naive/importers/record-type-modules.ts from the data model and anatomy-answers.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { AnatomyAnswers as Record } from "./records.d.ts";

/** Scores per product per question; the matrix is rendered from them */
export const AnatomyAnswers = recordType<Record>()({
  id: "anatomy-answers",
  function: "products",
  data: "transactional",
  route: null,
  paths: ["instance/**/product/anatomy/answers*.json","instance/**/product/anatomy.answers*.json","instance/**/purpose/anatomy.answers*.json"],
  schema: "anatomy-answers.schema.json",
});
export type AnatomyAnswers = Record;
