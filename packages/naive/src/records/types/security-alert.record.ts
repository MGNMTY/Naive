// Written by packages/naive/importers/record-type-modules.ts from the data model and security-alert.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { SecurityAlert as Record } from "./records.d.ts";

/** This guard raised this warning at this moment, and whoever read it judged it real or not, for this reason. */
export const SecurityAlert = recordType<Record>()({
  id: "security-alert",
  function: "it",
  data: "transactional",
  route: "it/security-alerts",
  paths: ["instance/**/it/security-alerts/*.json"],
  schema: "security-alert.schema.json",
  sourceRole: "of-record",
});
export type SecurityAlert = Record;
