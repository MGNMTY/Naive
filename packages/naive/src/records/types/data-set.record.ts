// Written by packages/naive/importers/record-type-modules.ts from the data model and data-set.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { DataSet as Record } from "./records.d.ts";

/** One set of data gathered or prepared to answer a question: what it covers, how it was gathered, the sets it was made from, each step taken on it, how large it is and where the file is. It never holds the data itself, nor anything about one person. */
export const DataSet = recordType<Record>()({
  id: "data-set",
  function: "capabilities",
  data: "master",
  route: "capabilities/data-sets",
  paths: ["instance/**/capabilities/data-sets/*.json"],
  schema: "data-set.schema.json",
  sourceRole: "of-record",
});
export type DataSet = Record;
