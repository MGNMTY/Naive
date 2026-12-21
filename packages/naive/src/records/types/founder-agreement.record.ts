// Written by packages/naive/importers/record-type-modules.ts from the data model and founder-agreement.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { FounderAgreement as Record } from "./records.d.ts";

/** What founders agreed: roles, commitment, IP, departure, deadlock; prose beside it */
export const FounderAgreement = recordType<Record>()({
  id: "founder-agreement",
  function: null,
  data: "master",
  route: null,
  paths: ["instance/**/governance/founder-agreement.json"],
  schema: "founder-agreement.schema.json",
});
export type FounderAgreement = Record;
