// Written by packages/naive/importers/record-type-modules.ts from the data model and raw-source.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { RawSource as Record } from "./records.d.ts";

/** A raw source and its text, written together by raw/sources/[id] write as { source, text }, create-only, with sha256 set by the router (EE-192). Raw is immutable (EE-070). */
export const RawSource = recordType<Record>()({
  id: "raw-source",
  function: null,
  data: "transactional",
  route: null,
  paths: ["instance/**/raw/sources/*/source.json"],
  schema: "raw-source.schema.json",
});
export type RawSource = Record;
