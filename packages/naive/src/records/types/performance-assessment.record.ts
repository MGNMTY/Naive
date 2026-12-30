// Written by packages/naive/importers/record-type-modules.ts from the data model and performance-assessment.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { PerformanceAssessment as Record } from "./records.d.ts";

/** One person's dated judgement of how well one thing did: a process, a project, a program, an area of work, a measure or a fix. It says what it was held against, what explains the result, what follows from it and what to keep, change or stop. It points at the readings it rests on and holds no figure of its own. A later judgement is a new record. */
export const PerformanceAssessment = recordType<Record>()({
  id: "performance-assessment",
  function: "capabilities",
  data: "transactional",
  route: "capabilities/performance-assessments",
  paths: ["instance/**/capabilities/performance-assessments/*.json"],
  schema: "performance-assessment.schema.json",
  sourceRole: "of-record",
});
export type PerformanceAssessment = Record;
