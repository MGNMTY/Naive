// Written by packages/naive/importers/record-type-modules.ts from the data model and access-grant.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { AccessGrant as Record } from "./records.d.ts";

/** One key, fob, badge or code issued to one holder for one place: what it opens, who has it, when it was issued and when it came back. Keys outlive the people who held them, so this is the list that is checked against the people record and the list a person revokes from. */
export const AccessGrant = recordType<Record>()({
  id: "access-grant",
  function: "assets",
  data: "master",
  route: "assets/access",
  paths: ["instance/**/assets/access/*.json"],
  schema: "access-grant.schema.json",
});
export type AccessGrant = Record;
