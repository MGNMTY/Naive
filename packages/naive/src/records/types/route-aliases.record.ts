// Written by packages/naive/importers/record-type-modules.ts from the data model and route-aliases.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { RouteAliases as Record } from "./records.d.ts";

/** Old routes kept as aliases of their new ones, so a rename does not break agents (EE-032) */
export const RouteAliases = recordType<Record>()({
  id: "route-aliases",
  function: null,
  data: null,
  route: null,
  paths: [],
  schema: "route-aliases.schema.json",
});
export type RouteAliases = Record;
