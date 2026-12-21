// Written by packages/naive/importers/record-type-modules.ts from the data model and swot.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Swot as Record } from "./records.d.ts";

/** Strengths, weaknesses, opportunities and threats, each item citing the records that show it (EE-283) */
export const Swot = recordType<Record>()({
  id: "swot",
  function: "strategy",
  data: "master",
  route: null,
  paths: ["instance/**/strategy/swot.json"],
  schema: "swot.schema.json",
});
export type Swot = Record;
