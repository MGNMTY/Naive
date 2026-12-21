// Written by packages/naive/importers/record-type-modules.ts from the data model and alignment.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Alignment as Record } from "./records.d.ts";

/** How the venture's products and agents must behave: principles with a source and a check (EE-053); a strategy statement, gated */
export const Alignment = recordType<Record>()({
  id: "alignment",
  function: "strategy",
  data: "master",
  route: null,
  paths: ["instance/**/strategy/alignment.json","instance/**/purpose/alignment.json"],
  schema: "alignment.schema.json",
});
export type Alignment = Record;
