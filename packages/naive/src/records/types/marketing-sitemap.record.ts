// Written by packages/naive/importers/record-type-modules.ts from the data model and marketing-sitemap.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { MarketingSitemap as Record } from "./records.d.ts";

/** The planned public site: each page's sections in order, with the MDX component, the need, the audience and why, when it shows, the internal record it draws on, the public variant to write and the copy drafted for it (EE-064, EE-065, EE-214); part of the marketing package handed to engineering */
export const MarketingSitemap = recordType<Record>()({
  id: "marketing-sitemap",
  function: "marketing-and-sales",
  data: "master",
  route: null,
  paths: ["instance/**/marketing/sitemap.json","instance/**/operations/marketing/sitemap.json"],
  schema: "marketing-sitemap.schema.json",
});
export type MarketingSitemap = Record;
