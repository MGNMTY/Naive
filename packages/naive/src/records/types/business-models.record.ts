// Written by packages/naive/importers/record-type-modules.ts from the data model and business-models.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { BusinessModels as Record } from "./records.d.ts";

/** Vocabulary: named extras beside the St. Gallen 55, which are the block ids of the pattern catalog it names (EE-268) */
export const BusinessModels = recordType<Record>()({
  id: "business-models",
  function: "strategy",
  data: "reference",
  route: null,
  paths: [],
  schema: "business-models.schema.json",
});
export type BusinessModels = Record;
