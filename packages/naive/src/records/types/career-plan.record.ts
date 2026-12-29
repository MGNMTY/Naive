// Written by packages/naive/importers/record-type-modules.ts from the data model and career-plan.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { CareerPlan as Record } from "./records.d.ts";

/** One person's plan for their work here: what they want from it, the roles they could move to, what each of those roles calls for, their next steps with dates, who guides them and what came of it. The person writes it with the one who guides them. It promises no job; whom the business names for a critical role is in the succession plan. */
export const CareerPlan = recordType<Record>()({
  id: "career-plan",
  function: "human-capital",
  data: "transactional",
  route: "people/career-plans",
  paths: ["instance/**/people/career-plans/*.json"],
  schema: "career-plan.schema.json",
  sourceRole: "of-record",
});
export type CareerPlan = Record;
