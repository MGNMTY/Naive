// 13.7.3.7 "Prepare performance reports": the report is built from the records whenever it is read. Before that, the
// functions that own the goals and the fixes in it are asked to bring them up to date.

import { placeOf } from "../../../../engine/program/acts.ts";
import { activity, both, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor } from "../../activity-parts.ts";
import { lastReading, show, steered, unfinished } from "./parts.ts";

export const prompts = {
  whereItStands: {
    id: "whereItStands",
    text: "A report is about to be made, and this goal is in it. Ask for the goal to be brought up to date. Say what day it is due, the result of each measure that serves it, on how many cases that rests, and the figure that was wanted. When only a few cases were counted, say that they are too few to tell, and do not call the result a rise or a fall. When its day has passed, ask whether it was met or missed. When its day is still to come, ask whether it still stands. When it was only proposed, say that nobody has agreed to it yet, and ask whether it is still wanted. Do not judge the goal yourself.",
  },
  howFarItIs: {
    id: "howFarItIs",
    text: "A report is about to be made, and this fix is in it. Ask for the fix to be brought up to date. Say what was to be done and by what day. When it is only proposed, say that nobody has started on it, and ask whether it will still be done and by when. When it is under way and its day has passed, say that it is not marked as done, and ask whether it is, and if not, by when. Name the steps that are not done when there are any.",
  },
} as const;

const STANDS = "where-it-stands", FAR = "how-far-it-is", SETTLED: readonly unknown[] = ["met", "missed", "dropped", "superseded"];
/** The measures that serve a goal, each with its last real reading. One that names no goal serves the only goal there is. */
const resultsFor = (f: Facts, g: Rec) => steered(f).flatMap((metric) => {
  const named = metric.value["goal"], reading = lastReading(f, metric);
  return reading && (named === undefined ? all(f, Goal).length === 1 : String(named).split("/")[0] === g.id) ? [{ metric, reading }] : [];
});
/** The goals to ask about: not settled yet, and with a result to show. */
const reported = (f: Facts): readonly Rec[] => all(f, Goal).filter((g) => !SETTLED.includes(g.value["status"]) && resultsFor(f, g).length > 0);
/** The fixes that have fallen behind: nobody has started, or their day has passed. */
const late = (f: Facts): readonly Rec[] => unfinished(f).filter((a) => (a.value["status"] ?? "proposed") === "proposed" || (typeof a.value["target_date"] === "string" && a.value["target_date"] < f.today));

const resultToReport: Guard = { says: `${placeOf(MetricReading)} holds a real reading of a measure in use that has a target`, reads: [placeOf(Metric), placeOf(MetricReading)], holds: (f) => steered(f).some((m) => lastReading(f, m) !== undefined) };
const goalToReport: Guard = { says: `${placeOf(Goal)} holds a goal that such a measure serves and that nobody has settled yet`, reads: [placeOf(Goal), placeOf(Metric), placeOf(MetricReading)], holds: (f) => reported(f).length > 0 };

export const prepareReports = activity({
  title: "Prepare performance reports",
  entry: both(resultToReport, goalToReport),
  exit: leftBehind("each goal the report speaks of, and each fix that has fallen behind, is asked to be brought up to date", [
    { record: Request, which: requestsFor(Goal, STANDS), fields: RAISED },
    { record: Request, which: requestsFor(CorrectiveAction, FAR), fields: RAISED, unless: "no fix has fallen behind" },
  ], [CorrectiveAction, Budget]),
  tasks: {
    "13.7.3.7.N1": request({
      title: "Ask where each goal stands", from: "13.7.3.7", wants: Goal, subject: STANDS, reads: [Goal, Metric, MetricReading], prompt: prompts.whereItStands,
      due: (f) => reported(f).map((g) => {
        const results = resultsFor(f, g);
        return {
          of: g.id,
          inputs: {
            goal: show([g], "statement", "status", "due"), its_day_has_passed: typeof g.value["due"] === "string" ? g.value["due"] < f.today : "it has no day",
            results: results.map(({ metric, reading }) => ({ measure: metric.value["name"], attribute: metric.value["attribute"], unit: metric.value["unit"], target: metric.value["target"], limitations: metric.value["limitations"], as_of: reading.value["as_of"], value: reading.value["value"], count: reading.value["count"] })),
          },
          basis: [...basisOf(Goal, [g]), ...basisOf(MetricReading, results.map((r) => r.reading)), ...basisOf(Metric, results.map((r) => r.metric))],
        };
      }),
    }),
    "13.7.3.7.N2": request({
      title: "Ask how far each late fix is", from: "13.7.3.7", wants: CorrectiveAction, subject: FAR, reads: [Goal], mayRead: [CorrectiveAction], prompt: prompts.howFarItIs,
      due: (f) => late(f).map((a) => ({ of: a.id, inputs: { fix: show([a], "title", "owner", "status", "steps", "target_date") }, basis: basisOf(CorrectiveAction, [a]) })),
    }),
  },
});
