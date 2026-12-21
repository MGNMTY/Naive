// Written by packages/naive/importers/record-type-modules.ts from the data model and payment.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Payment as Record } from "./records.d.ts";

/** One payment out or in: what it is for, the invoice it settles, the money account it moves on and the date the bank reports it. A person approves one, and the approval counts the payments already approved against that invoice and not yet fulfilled as well as what is already paid, because approving only against what is paid lets two approved payments settle one invoice twice and overpay it (the TLA+ model InvoicePayment, invariant NeverOverpaid). It carries no bank details, only the money account id. */
export const Payment = recordType<Record>()({
  id: "payment",
  function: "finance",
  data: "transactional",
  route: "finance/payments",
  paths: ["instance/**/finance/payments/*.json"],
  schema: "payment.schema.json",
});
export type Payment = Record;
