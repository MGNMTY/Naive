// Written by packages/naive/importers/record-type-modules.ts from the data model and marketing-brand.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { MarketingBrand as Record } from "./records.d.ts";

/** Brand tokens in the marketing package (Y-3): colors, licensed self-hosted typefaces (T-1), the font each role uses with scopes where nearer context wins (Y-5, T-2), voice rules (the global stylesheet for words), the logo and marks (P-24) and outside design systems by reference (Y-4). Read by every agent's layout; marketing/brand/tokens renders it for interfaces */
export const MarketingBrand = recordType<Record>()({
  id: "marketing-brand",
  function: "marketing-and-sales",
  data: "master",
  route: null,
  paths: ["instance/**/marketing/brand.json"],
  schema: "marketing-brand.schema.json",
});
export type MarketingBrand = Record;
