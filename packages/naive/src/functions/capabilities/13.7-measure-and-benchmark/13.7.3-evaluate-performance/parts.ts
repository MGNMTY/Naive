// What the activities of 13.7.3 "Evaluate performance" share: how a record is shown to a worker, which readings are real,
// and how a figure stands against its target. Each activity is in a file of its own beside ./program.ts.

import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { all } from "../../activity-parts.ts";

/** The named fields of each record, with its id. A field a record does not have is left out. Pure. */
export const show = (rs: readonly Rec[], ...fields: readonly string[]) => rs.map((r) => Object.fromEntries(["id", ...fields].flatMap((k) => (r.value[k] === undefined ? [] : [[k, r.value[k]]]))));
/** What a worker is told when there is no record of a type. */
export const NONE = "none on record";

/** The measures the business steers by: in use, with a figure to reach. */
export const steered = (f: Facts): readonly Rec[] => all(f, Metric).filter((m) => m.value["status"] === "active" && m.value["target"] !== undefined);
/**
 * The real readings of a measure in order of their days: no forecast and no budget, none of only a part of what it
 * measures, and none from before the day its definition took force.
 */
export const readingsOf = (f: Facts, m: Rec): readonly Rec[] => all(f, MetricReading).filter((r) => r.value["metric"] === m.id
  && (r.value["scenario"] === undefined || r.value["scenario"] === "actual") && (r.value["entity"] === undefined || r.value["entity"] === m.value["entity"])
  && String(r.value["as_of"]) >= String(m.value["defined_on"] ?? "")).toSorted((a, b) => (String(a.value["as_of"]) < String(b.value["as_of"]) ? -1 : 1));
export const lastReading = (f: Facts, m: Rec): Rec | undefined => readingsOf(f, m).at(-1);

const targetOf = (m: Rec) => m.value["target"] as { readonly value: number; readonly direction: "up" | "down" | "hold" };
/** Whether a figure reaches the target of its measure. */
export const reaches = (m: Rec, value: unknown): boolean => {
  const { value: wanted, direction } = targetOf(m), got = Number(value);
  return direction === "up" ? got >= wanted : direction === "down" ? got <= wanted : got === wanted;
};
/** The target of a measure in words, with its unit. */
export const targetInWords = (m: Rec): string => {
  const { value, direction } = targetOf(m);
  return `A target of ${{ up: "at least", down: "no more than", hold: "exactly" }[direction]} ${value} ${String(m.value["unit"])}`;
};

/** What the ids of both records of a miss begin with. 13.7.3.6 writes them, and 13.7.3.8 answers the question. */
export const MISSED = "missed-";
type Miss = { readonly metric: Rec; readonly reading: Rec; readonly id: string };
/** The measures whose last real reading missed the target. */
export const misses = (f: Facts): readonly Miss[] => steered(f).flatMap((metric) => {
  const reading = lastReading(f, metric);
  return reading && !reaches(metric, reading.value["value"]) ? [{ metric, reading, id: `${MISSED}${metric.id}-${String(reading.value["as_of"])}` }] : [];
});
/** The fixes that are neither done nor given up. */
export const unfinished = (f: Facts): readonly Rec[] => all(f, CorrectiveAction).filter((r) => r.value["status"] !== "completed" && r.value["status"] !== "cancelled");
