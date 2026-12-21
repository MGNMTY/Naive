// Written by packages/naive/importers/record-type-modules.ts from the data model and audit-finding.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { AuditFinding as Record } from "./records.d.ts";

/** One thing an audit, a control test or a review found wrong, written in the four parts a finding needs: what the rule said, what was actually so, why, and what it costs. It stays open until somebody answers it. */
export const AuditFinding = recordType<Record>()({
  id: "audit-finding",
  function: "risk-and-compliance",
  data: "transactional",
  route: "legal/audit-findings",
  paths: ["instance/**/legal/audit-findings/*.json"],
  schema: "audit-finding.schema.json",
});
export type AuditFinding = Record;
