// Written by packages/naive/importers/record-type-modules.ts from the data model and site-closure.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { SiteClosure as Record } from "./records.d.ts";

/** One place or piece of equipment the business leaves for good, from the reason for leaving to the day both sides signed for it. It holds what was found there, what was shut off, who was told, what was left and how clean it had to be. The rent and notice stay on the lease, each job and its cost on its work order, and the duty to watch the place afterwards on its obligation. */
export const SiteClosure = recordType<Record>()({
  id: "site-closure",
  function: "assets",
  data: "transactional",
  route: "assets/site-closures",
  paths: ["instance/**/assets/site-closures/*.json"],
  schema: "site-closure.schema.json",
  sourceRole: "of-record",
});
export type SiteClosure = Record;
