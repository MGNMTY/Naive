// Written by packages/naive/importers/record-type-modules.ts from the data model and raw-text.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { RawText as Record } from "./records.d.ts";

/** The text of a raw source. original.* stays out of git (EE-070). */
export const RawText = recordType<Record>()({
  id: "raw-text",
  function: null,
  data: "transactional",
  route: null,
  paths: ["instance/**/raw/sources/*/text.md"],
  schema: "raw-text.schema.json",
});
export type RawText = Record;
