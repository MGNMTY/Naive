// Written by packages/naive/importers/record-type-modules.ts from the data model and lease.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Lease as Record } from "./records.d.ts";

/** One lease or space commitment: term, rent, notice days, auto-renewal and personal guarantee (ASC 842, IFRS 16; APQC 10.1.3). Signing, renewing or giving notice is a founder decision. Only the assets agent (assets-agent) or a person writes it (writer function) */
export const Lease = recordType<Record>()({
  id: "lease",
  function: "assets",
  data: "master",
  route: null,
  paths: ["instance/**/assets/leases/*.json"],
  schema: "lease.schema.json",
});
export type Lease = Record;
