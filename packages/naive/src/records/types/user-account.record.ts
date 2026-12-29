// Written by packages/naive/importers/record-type-modules.ts from the data model and user-account.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { UserAccount as Record } from "./records.d.ts";

/** This holder can sign in to these systems with this account, proves who they are in these ways, and was last found to still need it or not on this day. */
export const UserAccount = recordType<Record>()({
  id: "user-account",
  function: "it",
  data: "master",
  route: "it/user-accounts",
  paths: ["instance/**/it/user-accounts/*.json"],
  schema: "user-account.schema.json",
  sourceRole: "of-record",
});
export type UserAccount = Record;
