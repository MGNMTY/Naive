// Written by packages/naive/importers/record-type-modules.ts from the data model and inventory-item.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { InventoryItem as Record } from "./records.d.ts";

/** One thing the business holds: a part, a material, a packaging item or a finished unit, with how it is identified, how many are held and free to sell, and where they sit. */
export const InventoryItem = recordType<Record>()({
  id: "inventory-item",
  function: "supply-chain",
  data: "master",
  route: "supply-chain/items",
  paths: ["instance/**/supply-chain/items/*.json"],
  schema: "inventory-item.schema.json",
});
export type InventoryItem = Record;
