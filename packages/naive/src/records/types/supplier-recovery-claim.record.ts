// Written by packages/naive/importers/record-type-modules.ts from the data model and supplier-recovery-claim.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { SupplierRecoveryClaim as Record } from "./records.d.ts";

/** One claim the business makes on a supplier for goods at fault: what was wrong and what proves it, the contract term it rests on, each cost claimed, what the supplier answered, what both agreed in writing and what came back. */
export const SupplierRecoveryClaim = recordType<Record>()({
  id: "supplier-recovery-claim",
  function: "customer-service",
  data: "transactional",
  route: "support/supplier-recovery-claims",
  paths: ["instance/**/support/supplier-recovery-claims/*.json"],
  schema: "supplier-recovery-claim.schema.json",
  sourceRole: "of-record",
});
export type SupplierRecoveryClaim = Record;
