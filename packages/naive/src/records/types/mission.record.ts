// Written by packages/naive/importers/record-type-modules.ts from the data model and mission.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Mission as Record } from "./records.d.ts";

/** What the business does, for whom and why (EE-283, APQC 1.2.1): one statement every strategy document cites; a strategy statement, gated */
export const Mission = recordType<Record>()({
  id: "mission",
  function: "strategy",
  data: "master",
  route: null,
  paths: ["instance/**/strategy/mission.json"],
  schema: "mission.schema.json",
});
export type Mission = Record;
