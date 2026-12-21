// Written by packages/naive/importers/record-type-modules.ts from the data model and upgrade-registry.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { UpgradeRegistry as Record } from "./records.d.ts";

/** Naive's versions with their guides, the migrations between them, and each package's version and channel (U-1 to U-6, EE-076). naive upgrade reads it from the installed copy */
export const UpgradeRegistry = recordType<Record>()({
  id: "upgrade-registry",
  function: null,
  data: null,
  route: null,
  paths: [],
  schema: "upgrade-registry.schema.json",
});
export type UpgradeRegistry = Record;
