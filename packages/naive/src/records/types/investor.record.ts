// Written by packages/naive/importers/record-type-modules.ts from the data model and data-master.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { DataMaster as Record } from "./records.d.ts";

/** An investor master record. Activity is an append-only stream. The package is never complete (EE-070). */
export const Investor = recordType<Record>()({
  id: "investor",
  function: "external-relationships",
  data: "master",
  route: null,
  paths: ["instance/**/investors/*.json"],
  schema: "data-master.schema.json",
});
export type Investor = Record;
