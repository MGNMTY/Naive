// Written by packages/naive/importers/record-type-modules.ts from the data model and emergency-plan.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { EmergencyPlan as Record } from "./records.d.ts";

/** What people do at one place when a fire, a spill, a storm or an injury puts them in danger: who takes charge, the steps from the alarm to going back in, the way out, the meeting place and the help to call. There is one for each place. */
export const EmergencyPlan = recordType<Record>()({
  id: "emergency-plan",
  function: "capabilities",
  data: "master",
  route: "capabilities/emergency-plans",
  paths: ["instance/**/capabilities/emergency-plans/*.json"],
  schema: "emergency-plan.schema.json",
  sourceRole: "of-record",
});
export type EmergencyPlan = Record;
