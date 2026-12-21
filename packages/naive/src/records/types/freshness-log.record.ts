// Written by packages/naive/importers/record-type-modules.ts from the data model and freshness-log.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { FreshnessLog as Record } from "./records.d.ts";

/** On-demand revalidations (a tag, a path or a package marked stale), checks that a record is still right, and phase changes: one append-only line each (Revalidating V-1, V-5, V-7) */
export const FreshnessLog = recordType<Record>()({
  id: "freshness-log",
  function: null,
  data: "transactional",
  route: null,
  paths: ["instance/**/knowledge/freshness.jsonl"],
  schema: "freshness-log.schema.json",
});
export type FreshnessLog = Record;
