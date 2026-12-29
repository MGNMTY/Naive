// Written by packages/naive/importers/record-type-modules.ts from the data model and succession-plan.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { SuccessionPlan as Record } from "./records.d.ts";

/** One role that was looked at for how badly the business would miss it, marked critical or not and why: what stops when it is empty, how long that can last, how hard it is to fill and how likely it is to fall empty. For a critical role it goes on to what the role will ask, who was looked at and by what measure, who was named, how ready each is, what they still have to learn and what they were told. */
export const SuccessionPlan = recordType<Record>()({
  id: "succession-plan",
  function: "human-capital",
  data: "transactional",
  route: "people/succession-plans",
  paths: ["instance/**/people/succession-plans/*.json"],
  schema: "succession-plan.schema.json",
  sourceRole: "of-record",
});
export type SuccessionPlan = Record;
