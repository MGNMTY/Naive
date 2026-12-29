// The period a metric's figure covers (B17 section 6), and the day a record's own date falls on. Pure arithmetic over
// days as YYYY-MM-DD: the caller gives today and the business's time zone, so nothing here reads a clock.

import type { Metric } from "../records/types/metric.record.ts";
import { addDays, localDate } from "../platform/clock.ts";

/** A calendar period, both ends included, with the word a sentence uses for its length. */
export interface Period { readonly start: string; readonly end: string; readonly by: "day" | "week" | "month" | "quarter" | "year" }

const isDay = (day: string): boolean => /^\d{4}-\d\d-\d\d$/.test(day) && !Number.isNaN(Date.parse(`${day}T00:00:00Z`)) && addDays(day, 0) === day;

/** What a person typed as a day, or null when it is not one on the calendar. */
export const dayTyped = (text: string): string | null => (isDay(text) ? text : null);

/** The length a frequency stands for, or null for one that is no calendar period. */
export const lengthOf = (frequency: Metric["frequency"]): Period["by"] | null => {
  switch (frequency) {
    case "daily": return "day";
    case "weekly": return "week";
    case "monthly": return "month";
    case "quarterly": return "quarter";
    case "yearly": return "year";
    default: return null;
  }
};

/** The period of that length which holds the day. A week starts on Monday (ISO 8601). */
export const periodHolding = (day: string, by: Period["by"]): Period => {
  if (by === "day") return { start: day, end: day, by };
  if (by === "week") {
    const start = addDays(day, -((new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7));
    return { start, end: addDays(start, 6), by };
  }
  const months = by === "month" ? 1 : by === "quarter" ? 3 : 12;
  const year = Number(day.slice(0, 4)), first = Math.floor((Number(day.slice(5, 7)) - 1) / months) * months + 1;
  const monthStart = (y: number, m: number): string => `${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}-01`;
  const next = first + months > 12 ? monthStart(year + 1, 1) : monthStart(year, first + months);
  return { start: monthStart(year, first), end: addDays(next, -1), by };
};

/**
 * The day a record's date falls on in the zone. A bare day, or a time with no zone of its own, is that day; a time
 * with one is read in `zone`. Null when the value is no date.
 */
export const dayOf = (value: unknown, zone: string): string | null => {
  if (typeof value !== "string" || !isDay(value.slice(0, 10))) return null;
  if (value.length === 10) return value;
  if (!/^.{10}T\d\d:\d\d/.test(value) || Number.isNaN(Date.parse(value))) return null;
  return /([zZ]|[+-]\d\d:?\d\d)$/.test(value) ? localDate(value, zone) : value.slice(0, 10);
};
