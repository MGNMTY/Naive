// Written by packages/naive/importers/record-type-modules.ts from the data model and knowledge-article.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { KnowledgeArticle as Record } from "./records.d.ts";

/** One reusable answer written in the words the question was asked in: the issue, the environment it applies to, the cause and the resolution, with the cases it came from and the day it is next reviewed. It is captured in the course of the work, not afterwards, and a person approves it before it is used outside the team. */
export const KnowledgeArticle = recordType<Record>()({
  id: "knowledge-article",
  function: "capabilities",
  data: "master",
  route: "capabilities/knowledge-articles",
  paths: ["instance/**/capabilities/knowledge-articles/*.json"],
  schema: "knowledge-article.schema.json",
});
export type KnowledgeArticle = Record;
