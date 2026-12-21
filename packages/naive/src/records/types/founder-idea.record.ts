// Written by packages/naive/importers/record-type-modules.ts from the data model and founder-idea.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { FounderIdea as Record } from "./records.d.ts";

/** An idea owned by a person, verbatim, at people/<person-id>/ideas/ (EE-114; founders/<handle>/ideas/ until the founders folder moves); a venture cites the idea it grew from */
export const FounderIdea = recordType<Record>()({
  id: "founder-idea",
  function: null,
  data: "transactional",
  route: null,
  paths: ["instance/people/*/ideas/*.json","instance/founders/*/ideas/*.json"],
  schema: "founder-idea.schema.json",
});
export type FounderIdea = Record;
