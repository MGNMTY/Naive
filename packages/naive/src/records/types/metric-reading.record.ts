// Written by packages/naive/importers/record-type-modules.ts from the data model and metric-reading.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { MetricReading as Record } from "./records.d.ts";

/** One reading of one metric at one moment: the figure, the window it covers, the count behind it and where it came from. It is appended once and never edited, so the series is the readings in order and a trend is read across several of them. */
export const MetricReading = recordType<Record>()({
  id: "metric-reading",
  function: "capabilities",
  data: "transactional",
  route: "capabilities/metric-readings",
  paths: ["instance/**/capabilities/metric-readings/*.json"],
  schema: "metric-reading.schema.json",
});
export type MetricReading = Record;
