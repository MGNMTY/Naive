// Written by packages/naive/importers/record-type-modules.ts from the data model and element-owners.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ElementOwners as Record } from "./records.d.ts";

/** The accountable owner a venture names for an element of APQC's framework, a role or a person (EE-187). An element with no entry takes its parent's owner, and a category with none is owned by its function's agent; packages/naive/src/engine/element-owners.ts resolves every element and check-owners.ts fails on one left unowned or an owner that names no role */
export const ElementOwners = recordType<Record>()({
  id: "element-owners",
  function: null,
  data: "master",
  route: null,
  paths: ["instance/**/operations/element-owners.json"],
  schema: "element-owners.schema.json",
});
export type ElementOwners = Record;
