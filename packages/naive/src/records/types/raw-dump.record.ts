// Written by packages/naive/importers/record-type-modules.ts from the data model and raw-dump.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { RawDump as Record } from "./records.d.ts";

/** One capture in the founder's own words, verbatim, one file per capture. Raw is immutable: a new capture is a new file, and an agent never rewrites one (EE-070). The single raw/dump.md of idea-dump stays readable */
export const RawDump = recordType<Record>()({
  id: "raw-dump",
  function: null,
  data: "transactional",
  route: null,
  paths: ["instance/**/raw/dump/*.md"],
  schema: "raw-dump.schema.json",
});
export type RawDump = Record;
