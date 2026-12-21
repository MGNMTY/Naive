// Written by packages/naive/importers/record-type-modules.ts from the data model and training-plan.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { TrainingPlan as Record } from "./records.d.ts";

/** What the business will have learned over a period and how: the competency gaps it starts from, the action against each one with the real task it will be practised on, how each will be judged, and the money and hours it may cost. */
export const TrainingPlan = recordType<Record>()({
  id: "training-plan",
  function: "human-capital",
  data: "transactional",
  route: "people/training-plans",
  paths: ["instance/**/people/training-plans/*.json"],
  schema: "training-plan.schema.json",
});
export type TrainingPlan = Record;
