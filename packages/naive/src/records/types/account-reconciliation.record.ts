// Written by packages/naive/importers/record-type-modules.ts from the data model and account-reconciliation.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { AccountReconciliation as Record } from "./records.d.ts";

/** One comparison of one ledger account with what stands outside it, such as a bank statement, a count, the asset register or a sister company's books, on one day. It holds both balances, each difference with its cause and what was corrected, who did it and who else checked it. The balance itself is still read from the journal. */
export const AccountReconciliation = recordType<Record>()({
  id: "account-reconciliation",
  function: "finance",
  data: "transactional",
  route: "finance/reconciliations",
  paths: ["instance/**/finance/reconciliations/*.json"],
  schema: "account-reconciliation.schema.json",
  sourceRole: "of-record",
});
export type AccountReconciliation = Record;
