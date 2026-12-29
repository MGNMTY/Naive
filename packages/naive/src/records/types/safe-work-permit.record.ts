// Written by packages/naive/importers/record-type-modules.ts from the data model and safe-work-permit.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { SafeWorkPermit as Record } from "./records.d.ts";

/** One leave, given inside the business, to start one dangerous job at one place for a set number of hours: the dangers, how each machine is shut off and who holds the keys, who does the work, which tools were found sound, who said it may start and who may stop it, and that all was clear before the machine ran again. What an authority allows is a permit. What the job is and what it costs is on its work order. */
export const SafeWorkPermit = recordType<Record>()({
  id: "safe-work-permit",
  function: "assets",
  data: "transactional",
  route: "assets/safe-work-permits",
  paths: ["instance/**/assets/safe-work-permits/*.json"],
  schema: "safe-work-permit.schema.json",
  sourceRole: "of-record",
});
export type SafeWorkPermit = Record;
