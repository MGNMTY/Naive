// Written by packages/naive/importers/record-type-modules.ts from the data model and document-passages.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { DocumentPassages as Record } from "./records.d.ts";

/** The passages of one document no other record holds (EE-282): the prose of each written section and a passage that fills a hole, at documents/<kind>.md for a kind of packages/naive/src/functions/documents.json. It is Markdown that reads as the document's own prose, a title and then each written section under its heading in catalog order, with the section id in an HTML comment a reader never sees (passagesMarkdown and passagesFrom in packages/naive/src/engine/documents.ts). Prose is kept as Markdown and facts as JSON records, which the document shows as text, lists and tables (decided 2026-12-01). An agent or a person writes it whole through the router, under the gate and provenance like any other record; who wrote each passage and when is on its provenance line. A document spans functions, so the type names none (function null). Route documents/[id] */
export const DocumentPassages = recordType<Record>()({
  id: "document-passages",
  function: null,
  data: "transactional",
  route: null,
  paths: ["instance/**/documents/*.md"],
  schema: "document-passages.schema.json",
});
export type DocumentPassages = Record;
