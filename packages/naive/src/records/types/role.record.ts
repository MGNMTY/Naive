// Written by packages/naive/importers/record-type-modules.ts from the data model and role.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Role as Record } from "./records.d.ts";

/** One role module in the role library (EE-229), its instructions rendered from it (EE-346): a person, agent or either role with its function, portfolio, grantable decision classes, default tier, lint suites, verifier (never itself) and skill, and the APQC PCF elements it answers for with their RACI part and the O*NET occupations it matches (EE-232). A venture's own roles at governance/roles/<id>/role.json overlay it by id, and so do Naive's own roles at company/agents/<id>/role.json for Naive itself (EE-238); a role in either may extend a library role and leave out what it inherits */
export const Role = recordType<Record>()({
  id: "role",
  function: null,
  data: null,
  route: null,
  paths: ["company/agents/*/role.json"],
  schema: "role.schema.json",
  sourceRole: "of-record",
});
export type Role = Record;
