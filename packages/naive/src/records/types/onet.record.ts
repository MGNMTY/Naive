// Written by packages/naive/importers/record-type-modules.ts from the data model and onet.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Onet as Record } from "./records.d.ts";

/** A compact O*NET reference (EE-232): one release's occupations by code and title, its detailed work activities and each occupation's activity links, with the attribution O*NET's CC BY 4.0 licence asks for. Written by packages/naive/importers/import-onet.ts; check-roles.ts --complete reads it to suggest occupations for a PCF element no role answers for */
export const Onet = recordType<Record>()({
  id: "onet",
  function: null,
  data: null,
  route: null,
  paths: [],
  schema: "onet.schema.json",
});
export type Onet = Record;
