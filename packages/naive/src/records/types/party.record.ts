// Written by packages/naive/importers/record-type-modules.ts from the data model and party.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Party as Record } from "./records.d.ts";

/** One organization or person the business deals with, named once: the master record each function's relationship record (account, customer, investor, supplier) points to with its party field (DAMA-DMBOK party master data; W3C ORG memberOf for a person's organizations). Names only, no contact details. Route parties/[id] */
export const Party = recordType<Record>()({
  id: "party",
  function: null,
  data: "master",
  route: null,
  paths: ["instance/**/parties/*.json"],
  schema: "party.schema.json",
});
export type Party = Record;
