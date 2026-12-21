// Written by packages/naive/importers/record-type-modules.ts from the data model and document-catalog.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { DocumentCatalog as Record } from "./records.d.ts";

/** Which documents a venture makes, in which format, from which records, and in what order (EE-218): the formats and what each is for, the rules for choosing one (slides for a live talk, a printed document for reading), the ladder a document climbs (a reading copy a person approved, then an interactive page, then the live site) and each kind's sections, so every claim in a rendered document cites a record. packages/naive/src/engine/render-document.ts writes the reading copy; the heavier formats are the harness's */
export const DocumentCatalog = recordType<Record>()({
  id: "document-catalog",
  function: null,
  data: null,
  route: null,
  paths: [],
  schema: "document-catalog.schema.json",
});
export type DocumentCatalog = Record;
