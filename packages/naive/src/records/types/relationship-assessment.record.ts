// Written by packages/naive/importers/record-type-modules.ts from the data model and relationship-assessment.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { RelationshipAssessment as Record } from "./records.d.ts";

/** One judgement, on one day, of the business's tie with one outside body: how much the body can help or harm the business, how good the tie is and what shows it, where it is weak, and what it would take to better it. A later judgement is a new record. Who holds the tie is on the relationship. */
export const RelationshipAssessment = recordType<Record>()({
  id: "relationship-assessment",
  function: "external-relationships",
  data: "transactional",
  route: "relationships/assessments",
  paths: ["instance/**/relationships/assessments/*.json"],
  schema: "relationship-assessment.schema.json",
  sourceRole: "of-record",
});
export type RelationshipAssessment = Record;
