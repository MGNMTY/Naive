// Written by packages/naive/importers/record-type-modules.ts from the data model and property-option.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { PropertyOption as Record } from "./records.d.ts";

/** One place the venture could work from, read from a public listing: what it is, what it holds, what it costs over a common period including the cost of getting out, and how it scores against the written requirement. Staying remote is one of the options and is costed beside the rest. */
export const PropertyOption = recordType<Record>()({
  id: "property-option",
  function: "assets",
  data: "transactional",
  route: "assets/property-options",
  paths: ["instance/**/assets/property-options/*.json"],
  schema: "property-option.schema.json",
});
export type PropertyOption = Record;
