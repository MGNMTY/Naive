// Written by packages/naive/importers/record-type-modules.ts from the data model and maintenance-plan.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { MaintenancePlan as Record } from "./records.d.ts";

/** One plan for a class of assets or a site: the maintenance approach per class with the reason for it, the targets the founder set, and the purchases planned with the month each is needed and the goal it serves. One plan, not a plan per conversation. */
export const MaintenancePlan = recordType<Record>()({
  id: "maintenance-plan",
  function: "assets",
  data: "transactional",
  route: "assets/plans",
  paths: ["instance/**/assets/plans/*.json"],
  schema: "maintenance-plan.schema.json",
});
export type MaintenancePlan = Record;
