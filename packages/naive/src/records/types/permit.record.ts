// Written by packages/naive/importers/record-type-modules.ts from the data model and permit.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Permit as Record } from "./records.d.ts";

/** One permission the venture needs before it builds, occupies or operates: a building, electrical or fire permit, the landlord's written consent, an occupancy certificate or an insurance endorsement. It holds what was applied for, what the authority gave back and what it requires while the venture holds it. Only a person signs or files one. */
export const Permit = recordType<Record>()({
  id: "permit",
  function: "assets",
  data: "transactional",
  route: "assets/permits",
  paths: ["instance/**/assets/permits/*.json"],
  schema: "permit.schema.json",
});
export type Permit = Record;
