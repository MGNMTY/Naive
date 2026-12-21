// Written by packages/naive/importers/record-type-modules.ts from the data model and framework.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Framework as Record } from "./records.d.ts";

/** A framework for thinking (telos, ambition tiers, OKRs): vocabulary, frames, a template and maps_to into canonical records; it never changes the schema (packages/naive/src/engine/check-frameworks.ts) */
export const Framework = recordType<Record>()({
  id: "framework",
  function: null,
  data: null,
  route: null,
  paths: [],
  schema: "framework.schema.json",
});
export type Framework = Record;
