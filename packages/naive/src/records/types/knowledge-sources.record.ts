// Written by packages/naive/importers/record-type-modules.ts from the data model and knowledge-sources.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { KnowledgeSources as Record } from "./records.d.ts";

/** Which source each record type lives in: the venture's own folder by default, or a connected source such as a GitHub repository (EE-037); its rules are the source-of-truth matrix: a system of record and owner per record type, attribute and context (EE-042) */
export const KnowledgeSources = recordType<Record>()({
  id: "knowledge-sources",
  function: null,
  data: "reference",
  route: null,
  paths: ["instance/**/knowledge/sources.json"],
  schema: "knowledge-sources.schema.json",
});
export type KnowledgeSources = Record;
