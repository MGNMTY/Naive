// Written by packages/naive/importers/record-type-modules.ts from the data model and authority-notice.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { AuthorityNotice as Record } from "./records.d.ts";

/** One letter from a tax authority, regulator, registry or court, with its own reference, what it is about, the clock on it and the answer the business sent back. Only a person answers an authority. */
export const AuthorityNotice = recordType<Record>()({
  id: "authority-notice",
  function: "risk-and-compliance",
  data: "transactional",
  route: "legal/authority-notices",
  paths: ["instance/**/legal/authority-notices/*.json"],
  schema: "authority-notice.schema.json",
});
export type AuthorityNotice = Record;
