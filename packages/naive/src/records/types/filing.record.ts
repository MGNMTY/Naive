// Written by packages/naive/importers/record-type-modules.ts from the data model and filing.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Filing as Record } from "./records.d.ts";

/** One return, report or registration the business files with an authority: what it is made on, the period it covers, when it was due, who signed and filed it, and what proves it was received. */
export const Filing = recordType<Record>()({
  id: "filing",
  function: "risk-and-compliance",
  data: "transactional",
  route: "legal/filings",
  paths: ["instance/**/legal/filings/*.json"],
  schema: "filing.schema.json",
});
export type Filing = Record;
