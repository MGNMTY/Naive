// Written by packages/naive/importers/record-type-modules.ts from the data model and constraints.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Constraints as Record } from "./records.d.ts";

/** What the venture must not do, whatever framework states its goals */
export const Constraints = recordType<Record>()({
  id: "constraints",
  function: "strategy",
  data: "master",
  route: null,
  paths: ["instance/**/strategy/constraints.json"],
  schema: "constraints.schema.json",
});
export type Constraints = Record;
