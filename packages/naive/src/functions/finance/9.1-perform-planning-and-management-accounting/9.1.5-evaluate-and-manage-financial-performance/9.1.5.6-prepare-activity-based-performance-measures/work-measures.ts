// What each kind of work cost last month, what one piece of it cost, and how each metric compares with its target
// (9.1.5.6). The word on the timesheet for a kind of work is the thing the metric measures.
import { both, type Facts } from "../../../../../engine/program/program.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { PayRun } from "../../../../../records/types/pay-run.record.ts";
import { Timesheet } from "../../../../../records/types/timesheet.record.ts";
import { countOfAll, countsIn, hourOfWork, hoursWorked, isActual, lastPayroll, monthOf } from "../../books.ts";
import { lastMonth } from "../../../the-books.ts";
import { byName, distinct, figuresOf, known, needs, per, tidy, type Worked } from "../../figures.ts";
import { listed, sum } from "../../../figures-and-words.ts";
import { valuesOf } from "../../../records-of-a-run.ts";

/** Hours whose entry does not say what work they were for. */
const UNSORTED = "not sorted";

/** One metric's figure for a month: the count of the whole, or of the kind of work it measures. Only plain counts add up, so the parts of any other metric give no whole. */
interface Read { readonly value: number; readonly count: number | undefined; readonly version: string | undefined }
const readIn = (f: Facts, m: Metric, month: string): Read | null => {
  const counts = countsIn(f, m.id, month), one = counts.get("") ?? counts.get(m.entity ?? "");
  if (one) return { value: one.value, count: one.count, version: one.definition_version };
  const all = m.kind === "base" ? countOfAll(counts) : null, parts = [...counts.values()];
  return all === null ? null : { value: all, count: sum(parts.map((r) => r.count ?? 0)), version: parts[0]?.definition_version };
};

/** How far a value is on the right side of its target. Below zero says by how much it misses. */
const towards = (target: NonNullable<Metric["target"]>, value: number): number => tidy(target.direction === "up" ? value - target.value : target.direction === "down" ? target.value - value : -Math.abs(value - target.value));
const compare = (f: Facts, m: Metric, month: string) => {
  const now = readIn(f, m, month);
  if (!now) return null;
  const past = distinct(valuesOf(f, MetricReading).filter((r) => r.metric === m.id && isActual(r)).map((r) => monthOf(r.as_of))).filter((x) => x < month).at(-1), then = past === undefined ? null : readIn(f, m, past);
  const enough = (r: Read): boolean => m.min_count === undefined || (r.count ?? 0) >= m.min_count, target = m.target ? towards(m.target, now.value) : null;
  return { value: now.value, target, met: target === null ? null : target >= 0, earlier: then && enough(now) && enough(then) && now.version === then.version ? now.value - then.value : null };
};

const work = (f: Facts): Worked => {
  const month = lastMonth(f.today), sheets = valuesOf(f, Timesheet), worked = hoursWorked(sheets, month).map((e) => ({ hours: e.hours, kind: e.task ?? UNSORTED })), hour = hourOfWork(lastPayroll(valuesOf(f, PayRun)));
  const kinds = distinct(sheets.flatMap((t) => t.entries.map((e) => e.task))), hours = byName(distinct(worked.map((e) => e.kind)), (kind) => sum(worked.filter((e) => e.kind === kind).map((e) => e.hours)));
  const metrics = valuesOf(f, Metric).flatMap((m) => m.status === "active" && m.entity !== undefined && kinds.includes(m.entity) ? [{ m, kind: m.entity, spent: hours[m.entity] ?? 0 }] : []), counted = metrics.filter(({ m, spent }) => m.kind === "base" && spent > 0);
  const pieces = known(Object.fromEntries(counted.map(({ m, kind, spent }) => {
    const done = readIn(f, m, month)?.value, name = counted.filter((x) => x.kind === kind).length > 1 ? `${kind}, ${m.id}` : kind;
    return [name, done === undefined ? null : { cost: hour && per(spent * hour.cost, done), per_hour: per(done, spent) }];
  })));
  const compared = Object.fromEntries(metrics.map(({ m }) => [m.id, compare(f, m, month)])), unread = metrics.filter(({ m }) => compared[m.id] === null).map(({ m }) => m.id), untargeted = metrics.filter(({ m }) => !m.target).map(({ m }) => m.id);
  return {
    figures: {
      "What each kind of work cost": hour && byName(Object.keys(hours), (kind) => (hours[kind] ?? 0) * hour.cost),
      "The cost of one piece of work, and how many are done in an hour": pieces,
      "How each compares with its target and with earlier periods": known(compared),
    },
    notes: [
      ...(hour ? [] : ["No finished payroll gives pay with its hours, so the time is shown and its cost is not."]),
      ...(hour && monthOf(hour.until) < month ? [`An hour of work costs what the payroll up to ${hour.until} says, which is the last one there is.`] : []),
      ...(hour && hour.without > 0 ? [`The cost of an hour of work leaves out ${hour.without} people whose pay names no hours.`] : []),
      ...(UNSORTED in hours ? ["Some hours do not say what work they were for, so they stand on a line of their own."] : []),
      ...(unread.length ? [`Nobody read ${listed(unread)} in ${month}.`] : []),
      ...(untargeted.length ? [`${listed(untargeted)} has no target to compare with.`] : []),
    ],
  };
};

export const workMeasures = {
  entry: both(
    needs(Metric, "a metric with a target", (metrics) => { const active = metrics.filter((m) => m.status === "active"); return !active.length || active.some((m) => m.target); }),
    needs(MetricReading, "a reading of what was done", (readings) => readings.some(isActual)),
    needs(Timesheet, "hours that say what work they were for", (sheets) => sheets.some((t) => t.entries.some((e) => e.task))),
  ),
  exit: figuresOf("each kind of work has its cost", [Metric, MetricReading, Timesheet, PayRun], work),
};
