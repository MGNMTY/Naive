// Written by packages/naive/importers/record-type-modules.ts from the data model and site-presence.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { SitePresence as Record } from "./records.d.ts";

/** How present the venture's public records are on its marketing site, item by item, with a score weighed by who the site must speak to now (EE-062) */
export const SitePresence = recordType<Record>()({
  id: "site-presence",
  function: null,
  data: "master",
  route: null,
  paths: ["instance/**/operations/marketing/site-presence.json"],
  schema: "site-presence.schema.json",
});
export type SitePresence = Record;
