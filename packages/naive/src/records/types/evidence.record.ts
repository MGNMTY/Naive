// Written by packages/naive/importers/record-type-modules.ts from the data model and evidence.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Evidence as Record } from "./records.d.ts";

/** Append-only results of running checks */
export const Evidence = recordType<Record>()({
  id: "evidence",
  function: null,
  data: "transactional",
  route: null,
  paths: ["instance/**/evidence/results/*.json"],
  schema: "evidence.schema.json",
});
export type Evidence = Record;
