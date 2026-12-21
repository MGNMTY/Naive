// Written by packages/naive/importers/record-type-modules.ts from the data model and bill-of-materials.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { BillOfMaterials as Record } from "./records.d.ts";

/** One revision of what goes into one product: the items and the quantity of each, what a unit costs in materials, and who approved it. A bill is superseded rather than edited, so a unit made last month can still be read against the bill it was made from. */
export const BillOfMaterials = recordType<Record>()({
  id: "bill-of-materials",
  function: "supply-chain",
  data: "master",
  route: "supply-chain/bills-of-materials",
  paths: ["instance/**/supply-chain/bills-of-materials/*.json"],
  schema: "bill-of-materials.schema.json",
});
export type BillOfMaterials = Record;
