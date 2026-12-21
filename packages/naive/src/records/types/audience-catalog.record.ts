// Written by packages/naive/importers/record-type-modules.ts from the data model and audience-catalog.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { AudienceCatalog as Record } from "./records.d.ts";

/** The one audience vocabulary (EE-303): who a document is written for, what that reader needs, and how far its words may travel. The catalog and audience.schema.json agree both ways. A route that serves the catalog is not built. */
export const AudienceCatalog = recordType<Record>()({
  id: "audience-catalog",
  function: null,
  data: null,
  route: null,
  paths: [],
  schema: "audience-catalog.schema.json",
});
export type AudienceCatalog = Record;
