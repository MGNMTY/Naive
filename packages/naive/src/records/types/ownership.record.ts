// Written by packages/naive/importers/record-type-modules.ts from the data model and ownership.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Ownership as Record } from "./records.d.ts";

/** The cap table: share classes and their rights, holders, grants with vesting, option pool, SAFEs and notes (EE-022) */
export const Ownership = recordType<Record>()({
  id: "ownership",
  function: "finance",
  data: "master",
  route: null,
  paths: ["instance/**/governance/ownership.json"],
  schema: "ownership.schema.json",
});
export type Ownership = Record;
