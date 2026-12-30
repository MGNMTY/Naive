// Written by packages/naive/importers/record-type-modules.ts from the data model and withholding-statement.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { WithholdingStatement as Record } from "./records.d.ts";

/** What one employee stated, over their signature, about the tax to be held back from their pay, as the payroll system holds it: which tax, what they stated, the pay it counts from and the statement it replaced. The payroll system is the system of record, so only its connection's report changes this record. The signed form itself is a document, kept where signed_copy says. */
export const WithholdingStatement = recordType<Record>()({
  id: "withholding-statement",
  function: "finance",
  data: "transactional",
  route: "finance/withholding-statements",
  paths: ["instance/**/finance/withholding-statements/*.json"],
  schema: "withholding-statement.schema.json",
  sourceRole: "mirrored",
});
export type WithholdingStatement = Record;
