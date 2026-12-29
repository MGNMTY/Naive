// 3.2.5.4 "Analyze channel performance": when a channel falls short, one question on whether to keep it, change it or close
// it. How far short it falls is worked out here on every read and stored nowhere.
//
// A channel is held to the target of each metric its aims name. A metric with no target in force is held to the reading
// before the latest, so the question is asked only when results fell. The question belongs to the month of the latest
// reading. While one is open the channel gets no second, whatever the month.
import { placeOf } from "../../../../../engine/program/acts.ts";
import type { Facts, Guard } from "../../../../../engine/program/program.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { eachMonthUnder } from "../../../records-under-one-name.ts";
import { all, stillNeeds } from "../../../what-a-run-reads.ts";
import { says } from "../../../what-a-text-says.ts";
import { questionAsked, questionTasks, type Occasion, type Topic, type Words } from "../../one-open-question.ts";
import { citesWrongly } from "../../what-a-reason-cites.ts";
import { realReadings } from "../real-readings.ts";

/** The three choices, by the ids an answer names. */
const CHOICES = ["keep", "improve", "close"] as const;
/** How many readings a worker is shown of one metric: a year of months. */
const SHOWN = 12;

/** One figure a channel is held to: its latest reading, what it is held against, and whether it falls short. */
type Figure = { readonly metric: string; readonly record: Metric | undefined; readonly latest: MetricReading; readonly before: MetricReading | undefined; readonly readings: readonly MetricReading[]; readonly against: number | undefined; readonly short: boolean };

const live = (f: Facts): readonly Channel[] => all(f, Channel).filter((c) => c.status !== "retired");
const metricsOf = (c: Channel): readonly string[] => [...new Set((c.objectives ?? []).flatMap((o) => o.metric === undefined ? [] : [o.metric]))];

const missed = (value: number, t: NonNullable<Metric["target"]>): boolean => t.direction === "up" ? value < t.value : t.direction === "down" ? value > t.value : value !== t.value;
const figuresOf = (f: Facts, c: Channel): readonly Figure[] => metricsOf(c).flatMap((metric): readonly Figure[] => {
  const readings = realReadings(f, metric), latest = readings.at(-1), before = readings.at(-2), record = all(f, Metric).find((m) => m.id === metric), target = record?.status === "retired" ? undefined : record?.target;
  return latest ? [{ metric, record, latest, before, readings: readings.slice(-SHOWN), against: target?.value ?? before?.value, short: target ? missed(latest.value, target) : before !== undefined && latest.value < before.value }] : [];
});

/** What is judged the main cause of what the latest reading shows: it happened after the reading before it. */
const mainCauses = (c: Channel, figures: readonly Figure[]) => (c.influences ?? []).filter((i) => i.weight === "main" && figures.some((x) =>
  (i.metric === undefined || i.metric === x.metric) && i.happened_on <= x.latest.as_of && (i.until ?? i.happened_on) > (x.before?.as_of ?? `${x.latest.as_of.slice(0, 7)}-00`)));

const wrongWith = (c: Channel, figures: readonly Figure[]) => (w: Words): string | null => {
  const ids = [...w.off, ...w.candidates.map((x) => x.id)], text = w.reasons.map((r) => r.claim).join("\n"), judged = figures.some((x) => x.short) ? figures.filter((x) => x.short) : figures;
  if (CHOICES.some((x) => !ids.includes(x)) || ids.length !== CHOICES.length) return `the choices are ${CHOICES.join(", ")}, and these are ${ids.join(", ")}`;
  const known = new Map<string, unknown>([[c.id, c], ...figures.flatMap((x): readonly (readonly [string, unknown])[] => [...(x.record ? [[x.metric, x.record] as const] : []), ...x.readings.map((r) => [r.id, r] as const)])]);
  const lost = w.candidates.flatMap((x) => x.evidence ?? []).find((e) => !known.has(e));
  if (lost !== undefined) return `a choice rests on ${lost}, which is no record of this channel's results`;
  for (const x of judged) for (const v of [x.latest.value, ...(x.against === undefined ? [] : [x.against])]) if (!says(text, v)) return `no reason says ${v}, which ${x.metric} is judged by now`;
  const cause = mainCauses(c, figures).find((i) => !says(text, i.what));
  if (cause) return `no reason says "${cause.what}", which is judged a main cause`;
  return w.reasons.map((r) => citesWrongly(r, known)).find((x) => x !== null) ?? null;
};

const occasions = (f: Facts): readonly Occasion[] => live(f).flatMap((c): readonly Occasion[] => {
  const figures = figuresOf(f, c), month = figures.map((x) => x.latest.as_of.slice(0, 7)).toSorted().at(-1);
  if (month === undefined) return [];
  const name = `channel-future-${c.id}`, id = `${name}-${month}`, short = figures.some((x) => x.short), mine = eachMonthUnder(all(f, DecisionRecord), name);
  return [{
    id, stands: mine.find((d) => d.status === "open") ?? mine.find((d) => d.id === id), opens: short,
    settled: { question: `${c.name} ${short ? "falls short" : "no longer falls short"}. Keep it, change it or close it?` },
    shown: {
      channel: { id: c.id, name: c.name, objectives: c.objectives, influences: c.influences ?? [] },
      results: figures.map((x) => ({ metric: x.metric, ...(x.record ? { name: x.record.name, attribute: x.record.attribute, unit: x.record.unit } : {}), held_to: x.record?.target && x.record.status !== "retired" ? { target: x.record.target } : { the_reading_before: x.before?.value }, falls_short: x.short, latest: x.latest, readings: x.readings })),
    },
    wrong: wrongWith(c, figures),
  }];
});

const unmeasured = (f: Facts): readonly string[] => live(f).flatMap((c) => !metricsOf(c).length ? [`${c.id} (a channel) names no metric that shows its aim, so whoever sets its aims has to name one`] : !figuresOf(f, c).length ? [`${metricsOf(c).join(" and ")} of ${c.id} has no reading of what happened (a metric reading)`] : []);

export const measured: Guard = {
  says: "a channel in use names a metric that has a reading of what happened",
  reads: [Channel, MetricReading].map(placeOf),
  lacks: (f) => stillNeeds("the aim of a channel in use names a metric, and there is a reading (a metric reading) of what happened to it", unmeasured(f)),
  holds: (f) => live(f).some((c) => figuresOf(f, c).length > 0),
};

const RULES = "Write candidates with exactly these ids: keep (keep the channel as it is), improve (keep it and change how it is run) and close (close it). Give each a short label with the channel's name in plain words, a why that makes the honest case for that choice from the results shown, proposed_by with kind agent, and in evidence the ids of the records it rests on. Do not plan the change itself. Write reasons for and against keeping the channel. The first says the latest result against what it is held to, both as the numbers shown. Say every influence whose weight is main in the words it is kept in. Each reason names its records in citations: ref is the id of the channel, the metric or the reading, and locator the field, such as value, target.value or influences. Say the value of every field you name. Use no figure that is not shown.";
export const prompts = {
  open: { id: "openChannelFuture", text: `This channel falls short. Set out for a person whether to keep it, change it or close it. ${RULES}` },
  again: { id: "redrawChannelFuture", text: `Nobody has answered this question yet, and a record behind it changed: no_longer_holds says what no longer holds. Draw the choices and the reasons up again from what is shown. now holds the words as they are. Keep word for word what still holds. ${RULES}` },
  propose: { id: "proposeChannelFuture", text: "A person answered this question, and a record behind it has changed since: no_longer_holds says what. The answer stays in force. Weigh the choices again by the results as they are now. When another choice is now the better one, write proposed with its id in answer and drafted_by with kind agent. The choices are the ones that are there. When the answer still holds, answer with an empty array." },
} as const;

const topic: Topic = { at: "3.2.5.4", ids: ["channel-future-"], reads: [Channel, MetricReading], mayRead: [Metric], occasions, prompts };
export const futureTasks = questionTasks(topic);
export const futureAsked = questionAsked(topic, (f) => unmeasured(f).join("; ") || null);
