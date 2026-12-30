// 13.7.3.6 "Analyze performance": a person says what stood in the way of each target that was missed, and one question is
// opened about the gap, which 13.7.3.8 answers.

import { create, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, task, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { BenchmarkComparison } from "../../../../records/types/benchmark-comparison.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { PerformanceAssessment } from "../../../../records/types/performance-assessment.record.ts";
import { all, leftBehind } from "../../activity-parts.ts";
import { MISSED, misses, NONE, readingsOf, show, targetInWords, unfinished } from "./parts.ts";

export const prompts = {
  whatToDoAboutIt: {
    id: "whatToDoAboutIt",
    text: "A measure missed its target. In question, ask what to do about this gap. Put the result with its month or day in it, and the figure that was wanted. When others gives the figure of businesses like this one, put that in too. When others says none on record, name no other business. In note, say what the figures cannot show: what the measure leaves out, anything odd about the period, and, when only a few cases were counted, that one more or less would change the figure a lot. Then say which fix was already under way. When a fix is only proposed, say that it was planned and not begun, so that the miss says nothing about whether it works. When fixes says none on record, say that nothing was under way. Use nothing that stands under left_out, because those two figures do not count the same thing. Do not say what to do, because a person decides that.",
  },
} as const;

const missed: Guard = {
  says: `${placeOf(MetricReading)} holds a real reading that missed the target of a measure in use`,
  reads: [placeOf(Metric), placeOf(MetricReading)], holds: (f) => misses(f).length > 0,
};
const judged = (f: Facts, id: string): Rec | undefined => all(f, PerformanceAssessment).find((r) => r.id === id);
type Cause = { readonly cause: string; readonly shown_by: string };
/** What a person said stood in the way, as the context the question rests on, so that nobody is asked it twice. */
const asReasons = (r: Rec) => ((r.value["causes"] ?? []) as readonly Cause[]).map((c) => ({ claim: `${c.cause.replace(/\.$/, "")}. Shown by: ${c.shown_by}`, kind: "context" }));
const comparisons = (f: Facts, m: Rec, fair: boolean): readonly Rec[] => all(f, BenchmarkComparison).filter((r) => r.value["metric"] === m.id && (r.value["comparable"] !== false) === fair);
/** The figure of others to set beside a miss: the newest one that counts the same thing. */
const others = (f: Facts, m: Rec) => { const [newest] = comparisons(f, m, true).toSorted((a, b) => (String(a.value["as_of"]) < String(b.value["as_of"]) ? 1 : -1)); return newest ? show([newest], "median", "unit", "as_of") : NONE; };

export const analyzePerformance = activity({
  title: "Analyze performance",
  entry: missed,
  exit: leftBehind("a person has said what stood in the way of each target missed, and one question is open about the gap", [
    { record: PerformanceAssessment, which: (r) => r.id.startsWith(MISSED), fields: ["id", "subject", "record", "against", "judgement", "readings", "causes", "advice", "assessed_by", "assessed_on"] },
    { record: DecisionRecord, which: (r) => r.id.startsWith(MISSED), fields: ["id", "question", "reasons", "note", "status"] },
  ], [BenchmarkComparison, CorrectiveAction]),
  tasks: {
    "13.7.3.6.N1": leaving(task.code.compute({
      title: "Set out each miss", act: create(PerformanceAssessment, "id", { ids: [MISSED] }), reads: [Metric, MetricReading],
      compute: (f) => misses(f).map(({ metric, reading, id }) => ({ id, value: {
        id, subject: `${String(metric.value["name"])} on ${String(reading.value["as_of"])}`, record: `${Metric.id}/${metric.id}`, against: targetInWords(metric),
        judgement: readingsOf(f, metric).length < Number(metric.value["min_count"] ?? 1) ? "unclear" : "not-met", readings: [reading.id], assessed_on: f.today,
      } })),
    }), ["causes", "advice", "assessed_by"]),
    "13.7.3.6.N2": task.person({
      title: "Say what stood in the way", act: create(PerformanceAssessment, "id", { ids: [MISSED] }), reads: [MetricReading], mayRead: [CorrectiveAction],
      asks: { id: "in-the-way", text: "What stood in the way, and what shows it? What could be better? If something was already being done about it, does it go on, change or stop? Who made this judgement?" },
      fill: ["causes", "advice", "assessed_by"], confirm: (_r, f) => ({ assessed_on: f.today }), only: (r) => r.id.startsWith(MISSED) && r.value["causes"] === undefined,
      shows: (_r, f) => (unfinished(f).length ? `Being done already: ${unfinished(f).map((a) => String(a.value["title"])).join(", ")}.` : "Nothing on record is being done already."),
    }),
    "13.7.3.6.N3": task.worker.generate({
      title: "Ask what to do about each miss", act: create(DecisionRecord, "id", { ids: [MISSED] }), reads: [Metric, MetricReading, PerformanceAssessment], mayRead: [BenchmarkComparison, CorrectiveAction], prompt: prompts.whatToDoAboutIt, fills: ["question", "note"],
      each: (f) => misses(f).flatMap(({ metric, reading, id }) => {
        const said = judged(f, id);
        return said ? [{ about: id, inputs: {
          measure: show([metric], "name", "attribute", "unit", "target", "limitations"), result: show([reading], "as_of", "value", "count", "note"), others: others(f, metric),
          fixes: all(f, CorrectiveAction).length ? show(unfinished(f), "title", "status") : NONE, left_out: show(comparisons(f, metric, false), "median"),
        }, fixed: { id, reasons: asReasons(said), status: "open" } }] : [];
      }),
    }),
  },
});
