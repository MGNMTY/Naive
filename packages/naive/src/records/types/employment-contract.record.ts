// Written by packages/naive/importers/record-type-modules.ts from the data model and employment-contract.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { EmploymentContract as Record } from "./records.d.ts";

/** The terms of work the business offers to or agrees with one person, or agrees with the union or other body that speaks for a group of its employees: the job, the pay and each later change to it, the benefits, what the offer depends on, how long it holds, the answer and who signed. A person issues it; an offer that is declined or runs out is void. */
export const EmploymentContract = recordType<Record>()({
  id: "employment-contract",
  function: "human-capital",
  data: "transactional",
  route: "people/employment-contracts",
  paths: ["instance/**/people/employment-contracts/*.json"],
  schema: "employment-contract.schema.json",
  sourceRole: "of-record",
});
export type EmploymentContract = Record;
