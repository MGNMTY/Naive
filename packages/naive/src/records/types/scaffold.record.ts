// Written by packages/naive/importers/record-type-modules.ts from the data model and scaffold.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Scaffold as Record } from "./records.d.ts";

/** Starting layers by phase, read by init-venture */
export const Scaffold = recordType<Record>()({
  id: "scaffold",
  function: null,
  data: "reference",
  route: null,
  paths: [],
  schema: "scaffold.schema.json",
});
export type Scaffold = Record;
