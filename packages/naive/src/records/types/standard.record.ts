// Written by packages/naive/importers/record-type-modules.ts from the data model and standard.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Standard as Record } from "./records.d.ts";

/** One outside standard per file (EE-150): what we take from it, its status (adopted, mapped, considered, rejected), the nouns and record types that use it and the gaps found in it. Names, users and status are checked by packages/naive/src/terms/standards-test.ts */
export const Standard = recordType<Record>()({
  id: "standard",
  function: null,
  data: null,
  route: null,
  paths: [],
  schema: "standard.schema.json",
});
export type Standard = Record;
