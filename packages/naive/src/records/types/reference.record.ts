// Written by packages/naive/importers/record-type-modules.ts from the data model and reference.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Reference as Record } from "./records.d.ts";

/** Each layer keeps the sources behind its defaults */
export const Reference = recordType<Record>()({
  id: "reference",
  function: null,
  data: null,
  route: null,
  paths: [],
  schema: "reference.schema.json",
});
export type Reference = Record;
