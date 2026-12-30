// Written by packages/naive/importers/record-type-modules.ts from the data model and obligation-assessment.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ObligationAssessment as Record } from "./records.d.ts";

/** On this day this rule was judged to hold the business, or not to, for this reason. The same rule is judged again when the business or the rule changes, and each judgment is kept. */
export const ObligationAssessment = recordType<Record>()({
  id: "obligation-assessment",
  function: "risk-and-compliance",
  data: "transactional",
  route: "legal/obligation-assessments",
  paths: ["instance/**/legal/obligation-assessments/*.json"],
  schema: "obligation-assessment.schema.json",
  sourceRole: "of-record",
});
export type ObligationAssessment = Record;
