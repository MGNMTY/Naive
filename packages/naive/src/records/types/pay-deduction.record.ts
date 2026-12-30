// Written by packages/naive/importers/record-type-modules.ts from the data model and pay-deduction.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { PayDeduction as Record } from "./records.d.ts";

/** One sum held back from one person's pay, run after run, as the payroll system holds it: how much, what allows it, the first and last pay it counts for, and to whom the money goes. The payroll system is the system of record, so only its connection's report changes this record, and a change is asked for with a request. What was actually held back in a run is on the pay run. */
export const PayDeduction = recordType<Record>()({
  id: "pay-deduction",
  function: "finance",
  data: "master",
  route: "finance/pay-deductions",
  paths: ["instance/**/finance/pay-deductions/*.json"],
  schema: "pay-deduction.schema.json",
  sourceRole: "mirrored",
});
export type PayDeduction = Record;
