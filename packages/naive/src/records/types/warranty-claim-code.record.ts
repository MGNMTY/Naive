// Written by packages/naive/importers/record-type-modules.ts from the data model and warranty-claim-code.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { WarrantyClaimCode as Record } from "./records.d.ts";

/** One code a warranty claim is sorted by: whether it names a fault, a repair or a trouble, what it means, the cover it falls under and the repair time allowed for it. Claims are read against the list, one record a code, so a code is added or retired without a new version of the promise to customers. */
export const WarrantyClaimCode = recordType<Record>()({
  id: "warranty-claim-code",
  function: "products",
  data: "reference",
  route: "product/warranty-claim-codes",
  paths: ["instance/**/product/warranty-claim-codes/*.json"],
  schema: "warranty-claim-code.schema.json",
  sourceRole: "of-record",
});
export type WarrantyClaimCode = Record;
