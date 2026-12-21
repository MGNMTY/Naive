// Written by packages/naive/importers/record-type-modules.ts from the data model and marketing-plan.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { MarketingPlan as Record } from "./records.d.ts";

/** The marketing plan for one period: where the business stands, what it means to achieve, whom it is for, how the marketing mix is set, what it asks finance for and how progress is checked. A go-to-market plan for a launch is the same record with its period set to the launch. */
export const MarketingPlan = recordType<Record>()({
  id: "marketing-plan",
  function: "marketing-and-sales",
  data: "master",
  route: "marketing/plans",
  paths: ["instance/**/marketing/plans/*.json"],
  schema: "marketing-plan.schema.json",
});
export type MarketingPlan = Record;
