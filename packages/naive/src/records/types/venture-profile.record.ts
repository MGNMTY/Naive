// Written by packages/naive/importers/record-type-modules.ts from the data model and venture-profile.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { VentureProfile as Record } from "./records.d.ts";

/** The venture's story and thesis in prose, beside venture.json */
export const VentureProfile = recordType<Record>()({
  id: "venture-profile",
  function: null,
  data: "master",
  route: null,
  paths: ["instance/**/profile.md"],
  schema: "venture-profile.schema.json",
});
export type VentureProfile = Record;
