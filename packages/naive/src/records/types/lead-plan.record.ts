// Written by packages/naive/importers/record-type-modules.ts from the data model and lead-plan.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { LeadPlan as Record } from "./records.d.ts";

/** One lead's plan (lead agents design, build plan item 3): its portfolio, the telos measures it is bound to, its bets citing measure and handoff ids, and its review cadence. A lead spans functions, so the type names none (function null). Route operations/lead/[id]; the file name avoids *.plan.json, which evidence/eval-plan matches */
export const LeadPlan = recordType<Record>()({
  id: "lead-plan",
  function: null,
  data: "master",
  route: null,
  paths: ["instance/**/operations/leads/*.json"],
  schema: "lead-plan.schema.json",
});
export type LeadPlan = Record;
