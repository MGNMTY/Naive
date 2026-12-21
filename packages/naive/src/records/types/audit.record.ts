// Written by packages/naive/importers/record-type-modules.ts from the data model and audit.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Audit as Record } from "./records.d.ts";

/** One audit of the business, internal or by somebody outside: what it was against, what period it covered, who performed it and what it concluded. The compliance scorecard is counted from these and from the obligations register, not written by hand. */
export const Audit = recordType<Record>()({
  id: "audit",
  function: "risk-and-compliance",
  data: "transactional",
  route: "legal/audits",
  paths: ["instance/**/legal/audits/*.json"],
  schema: "audit.schema.json",
});
export type Audit = Record;
