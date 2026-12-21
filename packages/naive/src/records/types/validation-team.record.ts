// Written by packages/naive/importers/record-type-modules.ts from the data model and validation-team.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ValidationTeam as Record } from "./records.d.ts";

/** Validation sub-score: skills needed, held and the gaps; cofounder sought (EE-026) */
export const ValidationTeam = recordType<Record>()({
  id: "validation-team",
  function: null,
  data: "master",
  route: null,
  paths: ["instance/**/people/team.json","instance/**/purpose/validation/team.json"],
  schema: "validation-team.schema.json",
});
export type ValidationTeam = Record;
