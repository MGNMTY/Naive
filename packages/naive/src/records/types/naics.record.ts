// Written by packages/naive/importers/record-type-modules.ts from the data model and naics.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Naics as Record } from "./records.d.ts";

/** NAICS 2022 as the US Census Bureau publishes it, levels 2 to 6 (EE-278): each code and its title verbatim from Census, with the three ranged sectors (31-33, 44-45, 48-49) as one code each. Written by packages/naive/importers/import-naics.ts from the Census file as published and checked by check-naics.ts */
export const Naics = recordType<Record>()({
  id: "naics",
  function: null,
  data: null,
  route: null,
  paths: [],
  schema: "naics.schema.json",
});
export type Naics = Record;
