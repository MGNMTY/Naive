// Written by packages/naive/importers/record-type-modules.ts from the data model and maintenance-procedure.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { MaintenanceProcedure as Record } from "./records.d.ts";

/** How one upkeep job is done on one kind of equipment or building part: what the thing must go on doing, the steps, when the job is due, who may do it, what it takes, how the power is shut off and locked, how it is checked before it goes back to work, and what is written down. The maintenance plan says which approach each class of asset gets and what it costs. A work order is the job done once by these steps. */
export const MaintenanceProcedure = recordType<Record>()({
  id: "maintenance-procedure",
  function: "assets",
  data: "master",
  route: "assets/maintenance-procedures",
  paths: ["instance/**/assets/maintenance-procedures/*.json"],
  schema: "maintenance-procedure.schema.json",
  sourceRole: "of-record",
});
export type MaintenanceProcedure = Record;
