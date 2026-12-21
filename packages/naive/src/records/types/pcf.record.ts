// Written by packages/naive/importers/record-type-modules.ts from the data model and pcf.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Pcf as Record } from "./records.d.ts";

/** APQC's Process Classification Framework 8.0, cross-industry, levels 1 to 5 (EE-165): each element's hierarchy id, name verbatim from APQC and element id, with the attribution APQC's licence requires. Written by packages/naive/importers/import-pcf.ts */
export const Pcf = recordType<Record>()({
  id: "pcf",
  function: null,
  data: null,
  route: null,
  paths: [],
  schema: "pcf.schema.json",
});
export type Pcf = Record;
