// Written by packages/naive/importers/record-type-modules.ts from the data model and venture-types.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { VentureTypes as Record } from "./records.d.ts";

/** The venture types create-venture scaffolds, and what each starts with (EE-082) */
export const VentureTypes = recordType<Record>()({
  id: "venture-types",
  function: null,
  data: null,
  route: null,
  paths: [],
  schema: "venture-types.schema.json",
});
export type VentureTypes = Record;
