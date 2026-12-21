// Written by packages/naive/importers/record-type-modules.ts from the data model and goal.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Goal as Record } from "./records.d.ts";

/** A canonical goal: statement, kind, horizon, measures with targets, owner. Framework-neutral: the telos, ambition tiers and other frameworks for thinking write goals through their maps_to (Torian, 2026-10-30). A durable record since EE-210: a status only a person settles (proposed, active, met, missed, dropped, superseded), the goal it serves (parent), the goals it replaces, a due date, where it came from (sources) and the result it was settled on. Every version stays readable from the provenance log and the blob store (naive goals history); packages/naive/src/engine/goals.ts holds the lifecycle and packages/naive/src/checks/check-goals.ts the links between goals and requirements */
export const Goal = recordType<Record>()({
  id: "goal",
  function: "strategy",
  data: "master",
  route: null,
  paths: ["instance/**/strategy/goals/*.json"],
  schema: "goal.schema.json",
});
export type Goal = Record;
