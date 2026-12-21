// Written by packages/naive/importers/record-type-modules.ts from the data model and data-master.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { DataMaster as Record } from "./records.d.ts";

/** A customer master record. Activity is an append-only stream. The package is never complete (EE-070). */
export const Customer = recordType<Record>()({
  id: "customer",
  function: "marketing-and-sales",
  data: "master",
  route: null,
  paths: ["instance/**/customers/*.json"],
  schema: "data-master.schema.json",
});
export type Customer = Record;
