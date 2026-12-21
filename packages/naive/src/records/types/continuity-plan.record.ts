// Written by packages/naive/importers/record-type-modules.ts from the data model and continuity-plan.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ContinuityPlan as Record } from "./records.d.ts";

/** One priority activity the business cannot stop doing, the founder's two limits on it, what it depends on, and the runbook somebody could follow on a bad day. It names where a backup or a credential is kept and never the credential itself. */
export const ContinuityPlan = recordType<Record>()({
  id: "continuity-plan",
  function: "risk-and-compliance",
  data: "master",
  route: "legal/continuity-plans",
  paths: ["instance/**/legal/continuity-plans/*.json"],
  schema: "continuity-plan.schema.json",
});
export type ContinuityPlan = Record;
