// Written by packages/naive/importers/record-type-modules.ts from the data model and supplier-capacity.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { SupplierCapacity as Record } from "./records.d.ts";

/** One dated statement of how much of one thing one supplier can deliver: on average, at its highest and at its lowest, how much of that is promised to the business, and how that is known. A new figure is a new statement. */
export const SupplierCapacity = recordType<Record>()({
  id: "supplier-capacity",
  function: "supply-chain",
  data: "transactional",
  route: "supply-chain/supplier-capacities",
  paths: ["instance/**/supply-chain/supplier-capacities/*.json"],
  schema: "supplier-capacity.schema.json",
  sourceRole: "of-record",
});
export type SupplierCapacity = Record;
