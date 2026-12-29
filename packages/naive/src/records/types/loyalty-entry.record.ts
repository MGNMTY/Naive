// Written by packages/naive/importers/record-type-modules.ts from the data model and loyalty-entry.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { LoyaltyEntry as Record } from "./records.d.ts";

/** One dated change to the credit of one loyalty member: earned, given, redeemed, lapsed or corrected. It is appended once and never moved. What a member still has, and what the business owes all members, is worked out from the entries and is never stored: earned, given and corrected-up add, and redeemed, lapsed and corrected-down take away. The rules and the worth of one unit are on the loyalty program. */
export const LoyaltyEntry = recordType<Record>()({
  id: "loyalty-entry",
  function: "marketing-and-sales",
  data: "transactional",
  route: "customers/loyalty-entries",
  paths: ["instance/**/customers/loyalty-entries/*.json"],
  schema: "loyalty-entry.schema.json",
  sourceRole: "of-record",
});
export type LoyaltyEntry = Record;
