// Written by packages/naive/importers/record-type-modules.ts from the data model and strategic-initiative.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { StrategicInitiative as Record } from "./records.d.ts";

/** One piece of work committed to so a goal is met (EE-283, APQC 1.3): goals served, owner, dates, budget and milestones, which take the place of the telos's phase exit criteria */
export const StrategicInitiative = recordType<Record>()({
  id: "strategic-initiative",
  function: "strategy",
  data: "master",
  route: null,
  paths: ["instance/**/strategy/initiatives/*.json"],
  schema: "strategic-initiative.schema.json",
});
export type StrategicInitiative = Record;
