// Written by packages/naive/importers/record-type-modules.ts from the data model and founder-reference.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { FounderReference as Record } from "./records.d.ts";

/** A work that forms the founder (book, podcast, film, essay), CSL-JSON field names, stored once at founder scope and cited by id, at people/<person-id>/references/ (raw triage files one there) or founders/<handle>/references/ until the founders folder moves */
export const FounderReference = recordType<Record>()({
  id: "founder-reference",
  function: null,
  data: "transactional",
  route: null,
  paths: ["instance/people/*/references/*.json","instance/founders/*/references/*.json"],
  schema: "founder-reference.schema.json",
});
export type FounderReference = Record;
