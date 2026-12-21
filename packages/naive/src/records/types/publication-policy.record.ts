// Written by packages/naive/importers/record-type-modules.ts from the data model and publication-policy.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { PublicationPolicy as Record } from "./records.d.ts";

/** Where the venture publishes and who may publish what there: channels, guidelines, checks, preview and approvers; every publication passes this gate (EE-025) */
export const PublicationPolicy = recordType<Record>()({
  id: "publication-policy",
  function: null,
  data: "master",
  route: null,
  paths: ["instance/**/governance/publication-policy.json"],
  schema: "publication-policy.schema.json",
});
export type PublicationPolicy = Record;
