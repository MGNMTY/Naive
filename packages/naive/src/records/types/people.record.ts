// Written by packages/naive/importers/record-type-modules.ts from the data model and people.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { People as Record } from "./records.d.ts";

/** The venture's people: role and hats per person; venture.json for human capital (EE-082) */
export const People = recordType<Record>()({
  id: "people",
  function: "human-capital",
  data: "master",
  route: null,
  paths: ["instance/**/people/people.json"],
  schema: "people.schema.json",
});
export type People = Record;
