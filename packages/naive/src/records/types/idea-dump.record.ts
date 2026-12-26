// Written by packages/naive/importers/record-type-modules.ts from the data model and idea-dump.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { IdeaDump as Record } from "./records.d.ts";

/** The founder's raw idea dump: every idea about the venture, verbatim and unprompted. Never rewritten by an agent (EE-059) */
export const IdeaDump = recordType<Record>()({
  id: "idea-dump",
  function: null,
  data: "transactional",
  route: null,
  paths: ["instance/**/raw/dump.md","instance/**/purpose/ideas/dump.md"],
  schema: "idea-dump.schema.json",
});
export type IdeaDump = Record;
