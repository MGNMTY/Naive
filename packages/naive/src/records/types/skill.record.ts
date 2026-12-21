// Written by packages/naive/importers/record-type-modules.ts from the data model and skill.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Skill as Record } from "./records.d.ts";

/** One competency the work takes, in the business's own words: what it is, the levels it is judged at, who holds it and which roles need it. The register is the business's skills taxonomy, and a skill nobody holds is a gap a person decides about. */
export const Skill = recordType<Record>()({
  id: "skill",
  function: "human-capital",
  data: "reference",
  route: "people/skills",
  paths: ["instance/**/people/skills/*.json"],
  schema: "skill.schema.json",
});
export type Skill = Record;
