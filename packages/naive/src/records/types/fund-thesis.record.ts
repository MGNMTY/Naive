// Written by packages/naive/importers/record-type-modules.ts from the data model and fund-thesis.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { FundThesis as Record } from "./records.d.ts";

/** A fund's thesis (EE-082) */
export const FundThesis = recordType<Record>()({
  id: "fund-thesis",
  function: "finance",
  data: "master",
  route: null,
  paths: ["instance/**/fund/thesis.json"],
  schema: "fund-thesis.schema.json",
});
export type FundThesis = Record;
