// Written by packages/naive/importers/record-type-modules.ts from the data model and pay-run.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { PayRun as Record } from "./records.d.ts";

/** One payroll run for one period: each person's gross, their earnings and deductions, the employer taxes and what they are paid net. The lines are the payslips, each person is named by people id, and the money leaves as a payment against a money account, so no bank details sit here. */
export const PayRun = recordType<Record>()({
  id: "pay-run",
  function: "finance",
  data: "transactional",
  route: "finance/pay-runs",
  paths: ["instance/**/finance/pay-runs/*.json"],
  schema: "pay-run.schema.json",
});
export type PayRun = Record;
