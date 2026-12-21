// Written by packages/naive/importers/record-type-modules.ts from the data model and fund-terms.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { FundTerms as Record } from "./records.d.ts";

/** A fund's terms and closes (EE-082) */
export const FundTerms = recordType<Record>()({
  id: "fund-terms",
  function: "finance",
  data: "master",
  route: null,
  paths: ["instance/**/fund/terms.json"],
  schema: "fund-terms.schema.json",
});
export type FundTerms = Record;
