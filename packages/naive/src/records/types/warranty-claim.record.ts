// Written by packages/naive/importers/record-type-modules.ts from the data model and warranty-claim.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { WarrantyClaim as Record } from "./records.d.ts";

/** One claim a customer makes under a warranty, beside the support case it came in as: which part failed and when, the proof, whether a warranty covers it and under which term, who is responsible, what was approved, and what was done. */
export const WarrantyClaim = recordType<Record>()({
  id: "warranty-claim",
  function: "customer-service",
  data: "transactional",
  route: "support/warranty-claims",
  paths: ["instance/**/support/warranty-claims/*.json"],
  schema: "warranty-claim.schema.json",
  sourceRole: "of-record",
});
export type WarrantyClaim = Record;
