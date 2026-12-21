// Written by packages/naive/importers/record-type-modules.ts from the data model and provenance-entry.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ProvenanceEntry as Record } from "./records.d.ts";

/** Who or what wrote each record, how, from what and under which decision: one append-only line per write, hash-chained, after W3C PROV (EE-031). A handoff package's membership gate writes <id>.provenance.jsonl beside the package; the line's sha256 is the package body's, so gates need not run in order, and the same gate on the same body is written once */
export const Provenance = recordType<Record>()({
  id: "provenance",
  function: null,
  data: "transactional",
  route: null,
  paths: ["instance/**/provenance.jsonl"],
  schema: "provenance-entry.schema.json",
});
export type Provenance = Record;
