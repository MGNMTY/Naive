// Written by packages/naive/importers/record-type-modules.ts from the data model and analysis-result.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { AnalysisResult as Record } from "./records.d.ts";

/** What one analysis found on one day: the question, the data and the plan it followed, the method and whether it suited the data, the figures with their range, and the unusual values. It is never edited, and a second run is a second result. A figure that a metric defines stays on its metric reading, and is named here. */
export const AnalysisResult = recordType<Record>()({
  id: "analysis-result",
  function: "capabilities",
  data: "transactional",
  route: "capabilities/analysis-results",
  paths: ["instance/**/capabilities/analysis-results/*.json"],
  schema: "analysis-result.schema.json",
  sourceRole: "of-record",
});
export type AnalysisResult = Record;
