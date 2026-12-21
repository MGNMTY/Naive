// Written by packages/naive/importers/record-type-modules.ts from the data model and validation-product-market-fit.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ValidationProductMarketFit as Record } from "./records.d.ts";

/** Validation sub-score: retention cohorts, Ellis survey and evidence that a segment keeps using it (EE-026) */
export const ValidationProductMarketFit = recordType<Record>()({
  id: "validation-product-market-fit",
  function: "strategy",
  data: "master",
  route: null,
  paths: ["instance/**/validation/product-market-fit.json","instance/**/purpose/validation/product-market-fit.json"],
  schema: "validation-product-market-fit.schema.json",
});
export type ValidationProductMarketFit = Record;
