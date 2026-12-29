// Written by packages/naive/importers/record-type-modules.ts from the data model and compensation-plan.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { CompensationPlan as Record } from "./records.d.ts";

/** What the business gives people for their work and by which rules: the least and the most each level pays, what pay is made of and what raises it, the benefits chosen with their cost and who answers for each, and the rights to leave. A person approves it; a change is a new plan that replaces it, so what it said before stays readable. A program for the people who work here is a record of its own. */
export const CompensationPlan = recordType<Record>()({
  id: "compensation-plan",
  function: "human-capital",
  data: "master",
  route: "people/compensation-plans",
  paths: ["instance/**/people/compensation-plans/*.json"],
  schema: "compensation-plan.schema.json",
  sourceRole: "of-record",
});
export type CompensationPlan = Record;
