// Written by packages/naive/importers/record-type-modules.ts from the data model and anatomy-profiles.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { AnatomyProfiles as Record } from "./records.d.ts";

/** For each anatomy part, APQC level and performer, exactly one rule says whether the cell is required, inherited, not used at the level or not applicable because a person performs it (EE-302). A not-applicable cell cites the rule's id, which is derived from its part, levels and lone performer */
export const AnatomyProfiles = recordType<Record>()({
  id: "anatomy-profiles",
  function: null,
  data: null,
  route: null,
  paths: [],
  schema: "anatomy-profiles.schema.json",
});
export type AnatomyProfiles = Record;
