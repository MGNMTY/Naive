// Written by packages/naive/importers/record-type-modules.ts from the data model and internal-terms.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { InternalTerms as Record } from "./records.d.ts";

/** Patterns that mark internal text (decision ids, attributions, record paths, codenames, phase jargon, draft markers); public output matches none of them (packages/naive/src/engine/check-leaks.ts). Naive's defaults in packages/naive/src/engine/internal-terms.json, the founder's own in the venture's governance/internal-terms.json */
export const InternalTerms = recordType<Record>()({
  id: "internal-terms",
  function: null,
  data: "master",
  route: null,
  paths: ["instance/**/governance/internal-terms.json"],
  schema: "internal-terms.schema.json",
});
export type InternalTerms = Record;
