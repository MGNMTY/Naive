// Written by packages/naive/importers/record-type-modules.ts from the data model and bug.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Bug as Record } from "./records.d.ts";

/** One defect: title, severity P0 to P3, status, the version it was found and fixed in, and how to reproduce it. Stable means no open P0 or P1 (naive bugs, packages/naive/src/engine/bugs.ts). */
export const Bug = recordType<Record>()({
  id: "bug",
  function: "products",
  data: "transactional",
  route: null,
  paths: ["instance/**/product/bugs/*.json"],
  schema: "bug.schema.json",
});
export type Bug = Record;
