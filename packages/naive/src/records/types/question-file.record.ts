// Written by packages/naive/importers/record-type-modules.ts from the data model and question-file.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { QuestionFile as Record } from "./records.d.ts";

/** The questions one judge site asks, beside the code that asks them or named by workflow steps (EE-253): the site, its detector, the line in force with a reason when it is not Typesafe's default, whether the state may leave the machine and what is kept out of it, the placeholders the code fills, and the questions in the judge protocol (judge-question.schema.json). Loaded by packages/naive/src/core/judge-questions.ts and checked by packages/naive/src/checks/check-judges.ts */
export const QuestionFile = recordType<Record>()({
  id: "question-file",
  function: null,
  data: null,
  route: null,
  paths: [],
  schema: "question-file.schema.json",
});
export type QuestionFile = Record;
