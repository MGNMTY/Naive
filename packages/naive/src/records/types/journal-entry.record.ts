// Written by packages/naive/importers/record-type-modules.ts from the data model and journal-entry.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { JournalEntry as Record } from "./records.d.ts";

/** One balanced entry posted to the ledger: its date, its period, its lines of debits and credits against ledger accounts, and the record it came from. The set of entries is the general ledger, and a trial balance is read from them rather than stored; a conversion names the exchange rate it used. */
export const JournalEntry = recordType<Record>()({
  id: "journal-entry",
  function: "finance",
  data: "transactional",
  route: "finance/journal",
  paths: ["instance/**/finance/journal/*.json"],
  schema: "journal-entry.schema.json",
});
export type JournalEntry = Record;
