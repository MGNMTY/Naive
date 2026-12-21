// Written by packages/naive/importers/record-type-modules.ts from the data model and founder-inspiration.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { FounderInspiration as Record } from "./records.d.ts";

/** A person who inspires the founder and what invokes their zeal; a private person is opaque */
export const FounderInspiration = recordType<Record>()({
  id: "founder-inspiration",
  function: null,
  data: "transactional",
  route: null,
  paths: ["instance/founders/*/inspirations/*.json"],
  schema: "founder-inspiration.schema.json",
});
export type FounderInspiration = Record;
