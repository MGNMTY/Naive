// Written by packages/naive/importers/record-type-modules.ts from the data model and metric.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Metric as Record } from "./records.d.ts";

/** One metric the business computes the same way every window: the question it answers, what is measured, how the figure is derived, its unit and frequency, the records it is computed from, and the reading that would make the business do something different. A definition that has to change becomes a new metric dated from the day it takes force, so a break in the series is never read as a trend. */
export const Metric = recordType<Record>()({
  id: "metric",
  function: "capabilities",
  data: "master",
  route: "capabilities/metrics",
  paths: ["instance/**/capabilities/metrics/*.json"],
  schema: "metric.schema.json",
});
export type Metric = Record;
