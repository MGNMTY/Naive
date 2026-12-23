// Written by packages/naive/importers/record-type-modules.ts from the data model and marketing-content.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { MarketingContent as Record } from "./records.d.ts";

/** Public variants of internal records, written by marketing agents as their own MDX: each names the record it is a variant of, its audience, whether it is published and who approved it; checked by the public gate (EE-064) */
export const MarketingContent = recordType<Record>()({
  id: "marketing-content",
  function: "marketing-and-sales",
  data: "master",
  route: null,
  paths: ["instance/**/marketing/content/**/*.mdx","instance/**/operations/marketing/content/**/*.mdx"],
  schema: "marketing-content.schema.json",
});
export type MarketingContent = Record;
