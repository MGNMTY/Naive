// Written by packages/naive/importers/record-type-modules.ts from the data model and publish-terms.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { PublishTerms as Record } from "./records.d.ts";

/** The names the publish lint flags in public copy, owned by the function that writes the words (EE-214): other companies' marks, and the names this venture never makes public, which are errors. It holds names only, never severities and never waivers, so the marketing agent can tighten the gate on itself without reaching naive.config.json */
export const PublishTerms = recordType<Record>()({
  id: "publish-terms",
  function: "marketing-and-sales",
  data: "master",
  route: null,
  paths: ["instance/**/marketing/publish-terms.json"],
  schema: "publish-terms.schema.json",
});
export type PublishTerms = Record;
