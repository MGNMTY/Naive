// Written by packages/naive/importers/record-type-modules.ts from the data model and candidate-assessment.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { CandidateAssessment as Record } from "./records.d.ts";

/** What one judge found about one candidate with one tool: what the candidate was told and agreed to first, what was seen for each thing the job asks for, how they think, what they want, anything that bears on safety at work, and the mark with its reason. The judge writes it once, before the judges talk to each other; a correction is a new one that replaces it. Health facts are never written in it. */
export const CandidateAssessment = recordType<Record>()({
  id: "candidate-assessment",
  function: "human-capital",
  data: "transactional",
  route: "people/candidate-assessments",
  paths: ["instance/**/people/candidate-assessments/*.json"],
  schema: "candidate-assessment.schema.json",
  sourceRole: "of-record",
});
export type CandidateAssessment = Record;
