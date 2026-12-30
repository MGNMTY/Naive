// The months a figure of 6.2 is worked out for, counted back from the business's day, and the reading that keeps one.

import type { Facts, Rec } from "../../../engine/program/program.ts";
import type { Timesheet as TimesheetRecord } from "../../../records/types/records.d.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Timesheet } from "../../../records/types/timesheet.record.ts";
import { held, record } from "../activity-tasks.ts";

/** The month so many months before the one a day is in, as 2026-11. One back is the last full month, and none is the month itself. */
export const monthBack = (day: string, back: number): string => {
  const n = Number(day.slice(0, 4)) * 12 + Number(day.slice(5, 7)) - 1 - back;
  return `${Math.floor(n / 12)}-${String((n % 12) + 1).padStart(2, "0")}`;
};
export const firstDay = (month: string): string => `${month}-01`;
export const lastDay = (month: string): string => new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0)).toISOString().slice(0, 10);
export const inMonth = (day: string, month: string): boolean => day.startsWith(`${month}-`);

/** A figure to so many decimals. */
export const rounded = (n: number, decimals: number): number => Number(n.toFixed(decimals));

/** Hours a person approved, whether or not they have been paid since. */
const APPROVED = new Set<TimesheetRecord["status"]>(["approved", "fulfilled"]);
/** Hours that were paid and not worked. */
const AWAY = new Set<TimesheetRecord["entries"][number]["pay_code"]>(["holiday", "sick", "leave"]);
/** The approved hours worked in a month, and how many people worked them. A timesheet that runs over the month's end gives only the days inside it. */
export const hoursWorked = (f: Facts, month: string): { readonly hours: number; readonly people: number } => {
  const worked = held(f, Timesheet).filter((t) => APPROVED.has(t.status))
    .map((t) => ({ person: t.person, hours: t.entries.filter((e) => inMonth(e.date, month) && !AWAY.has(e.pay_code)).reduce((n, e) => n + e.hours, 0) })).filter((t) => t.hours > 0);
  return { hours: worked.reduce((n, t) => n + t.hours, 0), people: new Set(worked.map((t) => t.person)).size };
};

/**
 * The reading of a measure for one month, or none while the measure is missing or retired. The readings of one month are
 * numbered, so a corrected figure is the next one beside the old, also when it goes back to what it was before, and the
 * same figure is never kept twice.
 */
export const monthReading = (f: Facts, metric: string, month: string, { entity, ...figure }: { readonly value: number; readonly count: number; readonly entity?: string }): readonly Rec[] => {
  if (!held(f, Metric).some((m) => m.id === metric && m.status !== "retired")) return [];
  const start = `${[metric, ...(entity === undefined ? [] : [entity]), month].join("-")}-`;
  const last = held(f, MetricReading).filter((r) => r.id.startsWith(start) && /^\d+$/.test(r.id.slice(start.length)))
    .map((r) => ({ r, n: Number(r.id.slice(start.length)) })).toSorted((a, b) => b.n - a.n)[0];
  const same = last !== undefined && last.r.value === figure.value && last.r.count === figure.count;
  return [record({ id: `${start}${same ? last.n : (last?.n ?? 0) + 1}`, metric, ...figure, period_start: firstDay(month), as_of: lastDay(month), entity })];
};
