// Written by packages/naive/importers/record-type-modules.ts from the data model and design-documents-registry.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { DesignDocumentsRegistry as Record } from "./records.d.ts";

/** Self-describing; which design documents a venture needs at which phase */
export const DesignDocumentsRegistry = recordType<Record>()({
  id: "design-documents-registry",
  function: "capabilities",
  data: "reference",
  route: null,
  paths: [],
  schema: "design-documents-registry.schema.json",
});
export type DesignDocumentsRegistry = Record;
