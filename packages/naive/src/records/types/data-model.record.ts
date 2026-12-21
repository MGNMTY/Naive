// Written by packages/naive/importers/record-type-modules.ts from the data model and data-model.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { DataModel as Record } from "./records.d.ts";

/** This file */
export const DataModel = recordType<Record>()({
  id: "data-model",
  function: null,
  data: null,
  route: null,
  paths: [],
  schema: "data-model.schema.json",
});
export type DataModel = Record;
