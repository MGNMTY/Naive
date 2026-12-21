// Written by packages/naive/importers/record-type-modules.ts from the data model and record-type-catalog.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { RecordTypeCatalog as Record } from "./records.d.ts";

/** The record types one function module owns as data (F-record-types); packages/naive/importers/record-catalog.ts generates each type's schema, data-model entry, route, need-now priors, package entry and generator from it */
export const RecordTypeCatalog = recordType<Record>()({
  id: "record-type-catalog",
  function: null,
  data: "reference",
  route: null,
  paths: [],
  schema: "record-type-catalog.schema.json",
});
export type RecordTypeCatalog = Record;
