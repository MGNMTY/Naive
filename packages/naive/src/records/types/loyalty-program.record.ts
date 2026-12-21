// Written by packages/naive/importers/record-type-modules.ts from the data model and loyalty-program.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { LoyaltyProgram as Record } from "./records.d.ts";

/** A standing program customers belong to: who may join, what they earn, what they can redeem and what one redemption costs the business. A member's own standing is kept on their customer record, not here. */
export const LoyaltyProgram = recordType<Record>()({
  id: "loyalty-program",
  function: "marketing-and-sales",
  data: "master",
  route: "customers/loyalty-programs",
  paths: ["instance/**/customers/loyalty-programs/*.json"],
  schema: "loyalty-program.schema.json",
});
export type LoyaltyProgram = Record;
