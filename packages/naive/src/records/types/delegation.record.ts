// Written by packages/naive/importers/record-type-modules.ts from the data model and delegation.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Delegation as Record } from "./records.d.ts";

export const Delegation = recordType<Record>()({
  id: "delegation",
  function: null,
  data: "master",
  route: null,
  paths: ["instance/**/governance/delegation.json"],
  schema: "delegation.schema.json",
});
export type Delegation = Record;
