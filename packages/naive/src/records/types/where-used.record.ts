// Written by packages/naive/importers/record-type-modules.ts from the data model and where-used.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { WhereUsed as Record } from "./records.d.ts";

/** For each fact kept once in its system of record, every place that repeats it; live children must show the parent's value (EE-042) */
export const WhereUsed = recordType<Record>()({
  id: "where-used",
  function: null,
  data: "derived",
  route: null,
  paths: ["instance/**/knowledge/where-used.json"],
  schema: "where-used.schema.json",
});
export type WhereUsed = Record;
