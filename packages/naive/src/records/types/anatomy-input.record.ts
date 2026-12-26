// Written by packages/naive/importers/record-type-modules.ts from the data model and anatomy-input.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { AnatomyInput as Record } from "./records.d.ts";

/** Product Anatomy input for one product with parts (venture, core, products, flows), such as Naive or Mentura */
export const AnatomyInput = recordType<Record>()({
  id: "anatomy-input",
  function: "products",
  data: "master",
  route: null,
  paths: ["instance/**/product/anatomy/*.json","instance/**/purpose/anatomy/*.json"],
  schema: "anatomy-input.schema.json",
});
export type AnatomyInput = Record;
