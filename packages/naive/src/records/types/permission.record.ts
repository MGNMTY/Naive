// Written by packages/naive/importers/record-type-modules.ts from the data model and permission.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Permission as Record } from "./records.d.ts";

/** One role's permission configuration (EE-308): its write reach, the decision classes it holds, what it may decide and the tools it needs, in one record per role. Permissions are configuration, not decisions. Owned by the it function, because APQC 8.0 puts identity and access management under IT, and written only by it-agent or a person (writer function). The founder's delegation and the role's own derived reach are the ceiling: packages/naive/src/checks/check-delegation.ts refuses a record that passes either, and the door refuses the write. Tightening is a plain write; widening moves the record to widening with the security-loosening decision it waits on, and only a person's answer puts the wider reach in place. Its status follows the permission kind in packages/naive/src/engine/kinds/permission.ts, and a role with no active record keeps the reach packages/naive/src/engine/agents/reach.ts derives for it. Route it/permissions/[id] */
export const Permission = recordType<Record>()({
  id: "permission",
  function: "it",
  data: "master",
  route: null,
  paths: ["instance/**/it/permissions/*.json"],
  schema: "permission.schema.json",
});
export type Permission = Record;
