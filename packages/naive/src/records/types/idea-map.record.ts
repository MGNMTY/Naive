// Written by packages/naive/importers/record-type-modules.ts from the data model and idea-map.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { IdeaMap as Record } from "./records.d.ts";

/** The idea dump mapped onto Naive's conventions: one <Idea> per idea, its text unchanged, tagged with departments, records and whether it exists (EE-059) */
export const IdeaMap = recordType<Record>()({
  id: "idea-map",
  function: "strategy",
  data: "master",
  route: null,
  paths: ["instance/**/ideas/map.mdx","instance/**/purpose/ideas/map.mdx"],
  schema: "idea-map.schema.json",
});
export type IdeaMap = Record;
