// Written by packages/naive/importers/record-type-modules.ts from the data model and integration.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Integration as Record } from "./records.d.ts";

/** Each layer's tools; interfaces must reach at least four layers */
export const Integration = recordType<Record>()({
  id: "integration",
  function: null,
  data: null,
  route: null,
  paths: [],
  schema: "integration.schema.json",
});
export type Integration = Record;
