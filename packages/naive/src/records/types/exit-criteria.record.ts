// Written by packages/naive/importers/record-type-modules.ts from the data model and exit-criteria.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ExitCriteria as Record } from "./records.d.ts";

/** A phase's canonical exit criteria, each serving a goal measure; the lifecycle gate reads these (packages/naive/src/engine/lifecycle.ts) */
export const ExitCriteria = recordType<Record>()({
  id: "exit-criteria",
  function: "strategy",
  data: "master",
  route: null,
  paths: ["instance/**/strategy/exit-criteria/*.json"],
  schema: "exit-criteria.schema.json",
});
export type ExitCriteria = Record;
