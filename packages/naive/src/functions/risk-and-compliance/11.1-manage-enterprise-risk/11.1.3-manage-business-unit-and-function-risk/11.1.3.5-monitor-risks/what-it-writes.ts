// What activity 11.1.3.5 writes: a request to assess a risk again when the latest reading of a sign it is watched by has reached its breach level.

import { Effect } from "effect";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { E11_1_3_5 } from "../../../handles.ts";
import { writing, type Waits, type WhatItWrites } from "../../../what-an-activity-writes.ts";
import { held, nothing, requests } from "../../../what-the-rules-share.ts";

/** What one sign says today: its latest reading has reached the breach level, it is quiet, or it cannot be read yet and waits on a record. */
type Sign =
  | { readonly is: "breach"; readonly metric: Metric; readonly reading: MetricReading; readonly breach: number }
  | { readonly is: "quiet" }
  | { readonly is: "waits"; readonly on: Waits };
const waitsOn = (type: string, why: string): Sign => ({ is: "waits", on: { type, why } });

/** Reads one sign. A budget, a forecast and a reading taken under another definition of the metric are not compared with its level. */
const readSign = (sign: string, metrics: readonly Metric[], readings: readonly MetricReading[]): Effect.Effect<Sign> => Effect.sync(() => {
  const metric = metrics.find((m) => m.id === sign);
  if (!metric) return waitsOn(Metric.id, `the sign ${sign} has no metric behind it`);
  if (metric.status === "retired") return { is: "quiet" };
  const breach = metric.bands?.breach, direction = metric.target?.direction;
  if (breach === undefined) return waitsOn(Metric.id, `the metric ${sign} has no breach level, and only a person sets one`);
  if (direction !== "up" && direction !== "down") return waitsOn(Metric.id, `the metric ${sign} does not say whether up or down is better, so its breach level has no side`);
  const reading = readings.filter((r) => r.metric === sign && (r.scenario ?? "actual") === "actual" && (r.definition_version ?? metric.defined_on) === metric.defined_on)
    .toSorted((a, b) => a.as_of.localeCompare(b.as_of)).at(-1);
  if (!reading) return waitsOn(MetricReading.id, `the metric ${sign} has no reading yet`);
  return (direction === "down" ? reading.value >= breach : reading.value <= breach) ? { is: "breach", metric, reading, breach } : { is: "quiet" };
});

export const askWhenASignTurns: WhatItWrites = {
  element: E11_1_3_5,
  does: "Asks for a risk to be assessed again when the latest reading of a sign it is watched by has reached the level a person set as a breach.",
  writes: [writing(Request, "id", "wants", "about", "from", "basis", "raised", "status")],
  reads: [Risk, Metric, MetricReading, Request],
  inputs: {
    missing: "A sign with no metric behind it, or no reading yet, is named as what the watch waits on. The other signs are still read.",
    poor: "A metric with no breach level cannot call for anything, so the watch waits on a person to set one. A budget or a forecast is not a reading of what happened.",
    changed: "Only the latest reading counts, so a sign that came back inside its level asks for nothing. A new breach on a later day asks again.",
    taken_back: "A retired metric and a closed risk are not watched.",
  },
  work: Effect.fnUntraced(function* (facts) {
    const watches = (yield* held(facts, Risk)).filter((r) => r.status !== "closed").flatMap((risk) => (risk.indicators ?? []).map((sign) => ({ risk, sign })));
    if (!watches.length) return yield* nothing("no live risk names a sign it is watched by");
    const metrics = yield* held(facts, Metric), readings = yield* held(facts, MetricReading);
    const signs = new Map(yield* Effect.forEach(new Set(watches.map((w) => w.sign)), (sign) => Effect.map(readSign(sign, metrics, readings), (read) => [sign, read] as const)));
    const breaches = watches.flatMap(({ risk, sign }) => { const read = signs.get(sign); return read?.is === "breach" ? [{ ...read, risk }] : []; });
    // Two signs of one risk that turned on the same day are one want: the risk is assessed once, on both.
    const sameWant = (a: (typeof breaches)[number], b: (typeof breaches)[number]): boolean => a.risk.id === b.risk.id && a.reading.as_of === b.reading.as_of;
    const wants = breaches.filter((b, i) => breaches.findIndex((x) => sameWant(x, b)) === i).map((first) => ({ ...first, turned: breaches.filter((x) => sameWant(x, first)) }));
    const asked = yield* requests(facts, E11_1_3_5, wants.map(({ risk, reading, turned }) => ({
      wants: Risk, on: { type: Risk, id: risk.id }, due: reading.as_of, basis: [`${Risk.id}/${risk.id}`, ...turned.map((x) => `${MetricReading.id}/${x.reading.id}`)],
      about: `Assess ${risk.title} again. ${turned.map((x) => `Its sign ${x.metric.name} read ${x.reading.value} ${x.reading.unit ?? x.metric.unit} on ${x.reading.as_of}, and a person set ${x.breach} as the breach level.`).join(" ")}`,
    })));
    const waits = [...signs.values()].flatMap((read) => (read.is === "waits" ? [read.on] : []));
    return { ...asked, waits, why: `signs watched: ${signs.size}; not readable yet: ${waits.length}; ${asked.why}` };
  }),
};
