// Written by packages/naive/importers/record-type-modules.ts from the data model and systems-catalog.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { SystemsCatalog as Record } from "./records.d.ts";

/** The systems of record create-venture offers per function (EE-083) */
export const SystemsCatalog = recordType<Record>()({
  id: "systems-catalog",
  function: "it",
  data: null,
  route: null,
  paths: [],
  schema: "systems-catalog.schema.json",
});
export type SystemsCatalog = Record;
