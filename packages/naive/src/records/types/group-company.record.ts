// Written by packages/naive/importers/record-type-modules.ts from the data model and group-company.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { GroupCompany as Record } from "./records.d.ts";

/** One company that counts in the accounts of the whole group: from which day and why, the share others own, and how its books are lined up with the group's. It names the party that is the company and repeats none of its details. */
export const GroupCompany = recordType<Record>()({
  id: "group-company",
  function: "finance",
  data: "master",
  route: "finance/group-companies",
  paths: ["instance/**/finance/group-companies/*.json"],
  schema: "group-company.schema.json",
  sourceRole: "of-record",
});
export type GroupCompany = Record;
