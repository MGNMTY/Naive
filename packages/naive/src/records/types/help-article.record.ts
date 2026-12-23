// Written by packages/naive/importers/record-type-modules.ts from the data model and help-article.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { HelpArticle as Record } from "./records.d.ts";

/** One answer a customer can read, written in the words the question was asked in: the issue, where it applies, the cause and the resolution. It is captured while a case is answered, a person approves it, and later replies cite it instead of being written again. */
export const HelpArticle = recordType<Record>()({
  id: "help-article",
  function: "customer-service",
  data: "master",
  route: "support/articles",
  paths: ["instance/**/support/articles/*.json"],
  schema: "help-article.schema.json",
  sourceRole: "of-record",
});
export type HelpArticle = Record;
