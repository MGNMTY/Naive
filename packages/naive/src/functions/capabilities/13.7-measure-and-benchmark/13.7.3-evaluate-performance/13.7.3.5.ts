// 13.7.3.5 "Identify performance trends": code works out where each measure will stand next period if nothing changes, and
// a person says what is behind the movement.

import { create, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, task, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { PerformanceAssessment } from "../../../../records/types/performance-assessment.record.ts";
import { versionOf } from "../../../../store/records.ts";
import { leftBehind } from "../../activity-parts.ts";
import { reaches, readingsOf, show, steered, targetInWords } from "./parts.ts";

export const prompts = {
  whereItGoes: {
    id: "whereItGoes",
    text: "Write a short note on this forecast. Say which way the figure is going, by about how much each period, and whether that is the wanted way. Say whether it will reach the target if nothing changes. The forecast takes for granted that nothing changes, so say so. When a reading has a note about something odd, say that too. Use only the figures you are given, and do not guess why the figure moves.",
  },
  whatFollows: {
    id: "whatFollows",
    text: "Say in one or two plain sentences what follows for the business if this figure goes on as it does: whether the target is reached or missed, on what day that shows, and what it means for the question the measure answers. Use only the figures you are given, and do not guess why the figure moves.",
  },
} as const;

const FORECAST = "forecast-", TREND = "trend-";
/** With two readings there is only a line, so a movement needs three. A person agreed it. */
const ENOUGH = 3;
const MONTHS: Readonly<Record<string, number>> = { monthly: 1, quarterly: 3, yearly: 12 }, DAYS: Readonly<Record<string, number>> = { daily: 1, weekly: 7 };
const day = (d: Date): string => d.toISOString().slice(0, 10);
/** The same day one period later, or null when the measure is not read by the calendar. The last day of a month moves to the last day of a month. */
const onePeriodOn = (from: string, frequency: string): string | null => {
  const [y = 0, m = 0, d = 0] = from.split("-").map(Number), days = DAYS[frequency], months = MONTHS[frequency];
  if (days !== undefined) return day(new Date(Date.UTC(y, m - 1, d + days)));
  if (months === undefined) return null;
  const last = (month: number): number => new Date(Date.UTC(y, month, 0)).getUTCDate();
  return day(new Date(Date.UTC(y, m - 1 + months, d === last(m) ? last(m + months) : Math.min(d, last(m + months)))));
};
/** The middle one of some numbers, or halfway between the two in the middle. */
const middle = (ns: readonly number[]): number => { const s = ns.toSorted((a, b) => a - b), n = s.length; return (s[Math.floor((n - 1) / 2)]! + s[Math.floor(n / 2)]!) / 2; };
/** Takes off the last digits a computer adds when it subtracts decimals. */
const tidy = (n: number): number => Number(n.toPrecision(12));

type Trend = { readonly metric: Rec; readonly readings: readonly Rec[]; readonly last: string; readonly next: string; readonly value: number };
/** Each measure that is followed, with where it will stand next period if nothing changes. */
const trends = (f: Facts): readonly Trend[] => steered(f).flatMap((metric) => {
  const readings = readingsOf(f, metric), values = readings.map((r) => Number(r.value["value"])), last = String(readings.at(-1)?.value["as_of"]);
  if (readings.length < ENOUGH) return [];
  const next = onePeriodOn(last, String(metric.value["frequency"]));
  return next === null ? [] : [{ metric, readings, last, next, value: tidy(values.at(-1)! + middle(values.slice(1).map((v, n) => v - values[n]!))) }];
});
const shown = (t: Trend) => ({ measure: show([t.metric], "name", "information_need", "unit", "frequency", "target"), readings: show(t.readings, "as_of", "value", "note"), forecast: { for: t.next, value: t.value, reaches_the_target: reaches(t.metric, t.value) } });

const aMovement: Guard = {
  says: `${placeOf(MetricReading)} holds three real readings or more of a measure in use that has a target and is read by the calendar`,
  reads: [placeOf(Metric), placeOf(MetricReading)], holds: (f) => trends(f).length > 0,
};

export const identifyTrends = activity({
  title: "Identify performance trends",
  entry: aMovement,
  exit: leftBehind("each measure followed has a forecast, and a person has said what is behind its movement", [
    { record: MetricReading, which: (r) => r.id.startsWith(FORECAST), fields: ["id", "metric", "scenario", "as_of", "value", "count", "source", "note", "inputs"] },
    { record: PerformanceAssessment, which: (r) => r.id.startsWith(TREND), fields: ["id", "subject", "record", "against", "judgement", "readings", "leads_to", "causes", "assessed_by", "assessed_on"] },
  ]),
  tasks: {
    "13.7.3.5.N1": task.worker.generate({
      title: "Work out where each measure will stand next period", act: create(MetricReading, "id", { ids: [FORECAST] }), reads: [Metric, MetricReading], prompt: prompts.whereItGoes, fills: ["note"],
      each: (f) => trends(f).map((t) => {
        const id = `${FORECAST}${t.metric.id}-${t.last}`;
        return { about: id, inputs: shown(t), fixed: {
          id, metric: t.metric.id, scenario: "forecast", as_of: t.next, value: t.value, count: t.readings.length, source: "the readings before it",
          inputs: t.readings.map((r) => ({ route: `${placeOf(MetricReading)}/${r.id}`, version: versionOf(r.value) })),
        } };
      }),
    }),
    "13.7.3.5.N2": leaving(task.worker.generate({
      title: "Say where each measure is going", act: create(PerformanceAssessment, "id", { ids: [TREND] }), reads: [Metric, MetricReading], prompt: prompts.whatFollows, fills: ["leads_to"],
      each: (f) => trends(f).map((t) => {
        const id = `${TREND}${t.metric.id}-${t.last}`;
        return { about: id, inputs: shown(t), fixed: {
          id, subject: `Where this is going: ${String(t.metric.value["name"])}`, record: `${Metric.id}/${t.metric.id}`, against: targetInWords(t.metric), judgement: reaches(t.metric, t.value) ? "met" : "not-met",
          readings: [...t.readings.map((r) => r.id), `${FORECAST}${t.metric.id}-${t.last}`], assessed_on: f.today,
        } };
      }),
    }), ["causes", "assessed_by"]),
    "13.7.3.5.N3": task.person({
      title: "Say what is behind the movement", act: create(PerformanceAssessment, "id", { ids: [TREND] }), reads: [MetricReading],
      asks: { id: "behind-it", text: "What do you think is behind this movement, and what shows it? Who made this judgement?" },
      fill: ["causes", "assessed_by"], confirm: (_r, f) => ({ assessed_on: f.today }), only: (r) => r.id.startsWith(TREND) && r.value["causes"] === undefined,
    }),
  },
});
