// Written by packages/naive/importers/record-type-modules.ts from the data model and ledger-account.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { LedgerAccount as Record } from "./records.d.ts";

/** One account of the business's chart of accounts: its code, what it holds, where it sits under its parent and the taxonomy element it reports as. An account that tracks a cost driver names the driver, so costs can be read by what causes them, and a cash account names the money account it mirrors. */
export const LedgerAccount = recordType<Record>()({
  id: "ledger-account",
  function: "finance",
  data: "master",
  route: "finance/accounts",
  paths: ["instance/**/finance/accounts/*.json"],
  schema: "ledger-account.schema.json",
});
export type LedgerAccount = Record;
