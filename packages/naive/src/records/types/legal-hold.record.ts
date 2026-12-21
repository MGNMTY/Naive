// Written by packages/naive/importers/record-type-modules.ts from the data model and legal-hold.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { LegalHold as Record } from "./records.d.ts";

/** One dated instruction to stop changing or deleting what a live matter touches: what set the duty off, who holds the material, which sources are frozen and which routine deletions are suspended. It names records and systems, never a credential. */
export const LegalHold = recordType<Record>()({
  id: "legal-hold",
  function: "risk-and-compliance",
  data: "transactional",
  route: "legal/legal-holds",
  paths: ["instance/**/legal/legal-holds/*.json"],
  schema: "legal-hold.schema.json",
});
export type LegalHold = Record;
