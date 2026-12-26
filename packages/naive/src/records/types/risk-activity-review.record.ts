// Written by packages/naive/importers/record-type-modules.ts from the data model and risk-activity-review.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { RiskActivityReview as Record } from "./records.d.ts";

/** On this day this person looked back at what is done about this risk, and changed this for that reason. It is one dated look back, written once. */
export const RiskActivityReview = recordType<Record>()({
  id: "risk-activity-review",
  function: "risk-and-compliance",
  data: "transactional",
  route: "legal/risk-activity-reviews",
  paths: ["instance/**/legal/risk-activity-reviews/*.json"],
  schema: "risk-activity-review.schema.json",
  sourceRole: "of-record",
});
export type RiskActivityReview = Record;
