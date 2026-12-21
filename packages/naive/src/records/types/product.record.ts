// Written by packages/naive/importers/record-type-modules.ts from the data model and product.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Product as Record } from "./records.d.ts";

export const Product = recordType<Record>()({
  id: "product",
  function: "products",
  data: "master",
  route: null,
  paths: ["instance/**/product/*.json","instance/**/products/*.json"],
  schema: "product.schema.json",
});
export type Product = Record;
