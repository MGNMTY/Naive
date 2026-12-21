// Written by packages/naive/importers/record-type-modules.ts from the data model and supplier.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Supplier as Record } from "./records.d.ts";

/** One approved supplier list entry (ISO 9001:2015 clause 8.4; APQC PCF 4.2.2): what the supplier may supply, its status, who approved it, its Kraljic risk class and whether it is a single source. Owned by the supply-chain function; only the supply-chain agent (supply-chain-agent) or a person writes it (writer function). Approval is a person's */
export const Supplier = recordType<Record>()({
  id: "supplier",
  function: "supply-chain",
  data: "master",
  route: null,
  paths: ["instance/**/supply-chain/suppliers/*.json"],
  schema: "supplier.schema.json",
});
export type Supplier = Record;
