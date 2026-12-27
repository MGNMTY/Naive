// Written by packages/naive/importers/record-type-modules.ts from the data model and data-source-check.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { DataSourceCheck as Record } from "./records.d.ts";

/** On one day, one outside source of data was looked at and tested before the business relied on it, and this is what was found. */
export const DataSourceCheck = recordType<Record>()({
  id: "data-source-check",
  function: "it",
  data: "transactional",
  route: "it/data-source-checks",
  paths: ["instance/**/it/data-source-checks/*.json"],
  schema: "data-source-check.schema.json",
  sourceRole: "of-record",
});
export type DataSourceCheck = Record;
