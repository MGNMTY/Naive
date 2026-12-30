// Written by packages/naive/importers/record-type-modules.ts from the data model and payee-account-check.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { PayeeAccountCheck as Record } from "./records.d.ts";

/** One check of the bank account a payee asks to be paid on, when it is new or was changed: who asked and how, which contact already known was called back, what they answered and whether money may go there. It is appended once and never edited, and it never holds the account number. */
export const PayeeAccountCheck = recordType<Record>()({
  id: "payee-account-check",
  function: "finance",
  data: "transactional",
  route: "finance/payee-account-checks",
  paths: ["instance/**/finance/payee-account-checks/*.json"],
  schema: "payee-account-check.schema.json",
  sourceRole: "of-record",
});
export type PayeeAccountCheck = Record;
