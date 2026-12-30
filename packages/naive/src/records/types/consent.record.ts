// Written by packages/naive/importers/record-type-modules.ts from the data model and consent.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Consent as Record } from "./records.d.ts";

/** One answer one person gave, on one day, to one use of their details, such as selling emails or being kept in mind for a job: yes or no, for which use, by which means and how they said it. It is never changed. Taking a yes back is a later answer of no, and whether a yes still stands is read from the newest answer. */
export const Consent = recordType<Record>()({
  id: "consent",
  function: null,
  data: "transactional",
  route: "business/consents",
  paths: ["instance/**/business/consents/*.json"],
  schema: "consent.schema.json",
  sourceRole: "of-record",
});
export type Consent = Record;
