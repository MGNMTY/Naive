// Written by packages/naive/importers/record-type-modules.ts from the data model and team-plan.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { TeamPlan as Record } from "./records.d.ts";

/** Who the venture needs, agent or person, when, with what authority, and where a human stays in the loop; recruiting briefs for open person roles (EE-029) */
export const TeamPlan = recordType<Record>()({
  id: "team-plan",
  function: "human-capital",
  data: "master",
  route: null,
  paths: ["instance/**/people/team-plan.json","instance/**/operations/team-plan.json"],
  schema: "team-plan.schema.json",
});
export type TeamPlan = Record;
