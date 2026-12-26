// The readings of one metric that say what really happened, oldest first. A budget or a forecast is what was expected.
import type { Facts } from "../../../../engine/program/program.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { all } from "../what-the-records-say.ts";

export const realReadings = (f: Facts, metric: string | undefined): readonly MetricReading[] =>
  metric === undefined ? [] : all(f, MetricReading).filter((r) => r.metric === metric && (r.scenario ?? "actual") === "actual").toSorted((a, b) => a.as_of < b.as_of ? -1 : a.as_of > b.as_of ? 1 : 0);
