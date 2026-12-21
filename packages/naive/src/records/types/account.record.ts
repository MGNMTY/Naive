// Written by packages/naive/importers/record-type-modules.ts from the data model and account.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Account as Record } from "./records.d.ts";

/** A named party the venture keeps a record for: client, customer, user, member or partner (EE-021). Optional. Its party field names the shared party record it is a relationship with */
export const Account = recordType<Record>()({
  id: "account",
  function: null,
  data: "master",
  route: null,
  paths: ["instance/**/accounts/*/account.json"],
  schema: "account.schema.json",
});
export type Account = Record;
