// Written by packages/naive/importers/record-type-modules.ts from the data model and validation-pricing.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ValidationPricing as Record } from "./records.d.ts";

/** Validation sub-score: price model, points, buyer and evidence they pay (EE-026) */
export const ValidationPricing = recordType<Record>()({
  id: "validation-pricing",
  function: "strategy",
  data: "master",
  route: null,
  paths: ["instance/**/validation/pricing.json","instance/**/purpose/validation/pricing.json"],
  schema: "validation-pricing.schema.json",
});
export type ValidationPricing = Record;
