// 6.5.4.3: the question that follows when the share of claims approved is past the line a person set for it.

import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { APPROVED } from "../6.5.4.2-monitor-and-report-on-warranty-management-metrics/warranty-figures.ts";
import { citesOne, linePassed, newestReadings, question, readingsThatCount } from "../../monthly-measures.ts";
import { pathOf } from "../../../activity-tasks.ts";

const HANDLING = "warranty-handling-";
export const claimQuestions = (f: Facts): readonly Rec[] => newestReadings(f, APPROVED).filter((r) => r.entity === undefined).flatMap((r) => {
  const line = linePassed(f, APPROVED, r.value), month = r.as_of.slice(0, 7);
  return line === undefined ? [] : [question(`${HANDLING}${month}`, `What do we change about how warranty claims are handled? The share approved was ${r.value} against ${line} in ${month}.`, ["change how claims are handled", "leave it"],
    `${r.id} reads ${r.value} against ${line}`, [pathOf(MetricReading, r.id)])];
});
/** Whether the figure behind such a question is gone, or was corrected to one that asks nothing. */
export const figureGone = (r: Rec, f: Facts): boolean => r.id.startsWith(HANDLING) && !citesOne(r, new Set(readingsThatCount(f, APPROVED).map((x) => pathOf(MetricReading, x.id))));
