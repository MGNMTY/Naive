// Written by packages/naive/importers/record-type-modules.ts from the data model and freshness-profiles.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { FreshnessProfiles as Record } from "./records.d.ts";

/** Default freshness profiles by record type (Revalidating V-2): stale, revalidate and expire after Next.js cacheLife, plus per_phase and live; a venture overrides them under freshness in naive.config.json */
export const FreshnessProfiles = recordType<Record>()({
  id: "freshness-profiles",
  function: null,
  data: null,
  route: null,
  paths: [],
  schema: "freshness-profiles.schema.json",
});
export type FreshnessProfiles = Record;
