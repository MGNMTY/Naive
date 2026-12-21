// Written by packages/naive/importers/record-type-modules.ts from the data model and pcf-roles.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { PcfRoles as Record } from "./records.d.ts";

/** The PCF side of the link between roles and APQC's framework (EE-232): for each element some library role names in its pcf field, those roles with their RACI part. Generated from the role library by packages/naive/src/engine/generators/pcf-roles.ts, never written by hand, so the link is held both ways and cannot drift; --check fails when it is stale */
export const PcfRoles = recordType<Record>()({
  id: "pcf-roles",
  function: null,
  data: null,
  route: null,
  paths: [],
  schema: "pcf-roles.schema.json",
});
export type PcfRoles = Record;
