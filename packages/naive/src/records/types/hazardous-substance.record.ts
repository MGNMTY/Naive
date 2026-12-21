// Written by packages/naive/importers/record-type-modules.ts from the data model and hazardous-substance.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { HazardousSubstance as Record } from "./records.d.ts";

/** One hazardous material the venture holds, read from its safety data sheet: what it is, how it is classified, how much there is, where it is kept, what the sheet requires for storage and handling, and whether those controls are actually in place. */
export const HazardousSubstance = recordType<Record>()({
  id: "hazardous-substance",
  function: "assets",
  data: "master",
  route: "assets/hazardous-substances",
  paths: ["instance/**/assets/hazardous-substances/*.json"],
  schema: "hazardous-substance.schema.json",
});
export type HazardousSubstance = Record;
