// 13.3.4.5 "Assess the EQMS performance", as ./writes.ts says.

import { create, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, task, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { Audit } from "../../../../records/types/audit.record.ts";
import { BenchmarkComparison } from "../../../../records/types/benchmark-comparison.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Meeting } from "../../../../records/types/meeting.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { PerformanceAssessment } from "../../../../records/types/performance-assessment.record.ts";
import { Postmortem } from "../../../../records/types/postmortem.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestInTheirWords, requestsFor } from "../../activity-parts.ts";
import { counted, goals, lastMonth, listOf, newest, REVIEW, show, textOf } from "./parts.ts";

export const prompts = {
  whatTheFactsPointTo: {
    id: "whatTheFactsPointTo",
    text: "Write what the business could decide about how it looks after quality. The first choice is to keep it as it is, with how the figures stand now, how they moved, what they aim at and how the business stands beside others of its kind. After it comes one choice for each change the facts point to, with the fact beside it. Use only the records you are given. Say so plainly when a figure rests on few cases, when no goal was read or a goal was dropped, when nothing that went wrong was looked into, when an account of it drew no lesson, when nobody has checked from the outside or a check was called off, when no fix is on record or a fix has not begun, and when the business was compared with nobody. Leave out a comparison marked as not comparable, because its two figures were not measured the same way. Do not say which choice is best, because a person chooses.",
  },
  fixToFollowUp: {
    id: "fixToFollowUp",
    text: "This fix is late, or every step of it is done and nobody has checked that it worked. When it is late, name the step and the day it was due, and ask for a new day. When it is done, ask who looks whether it worked and by what day. That must be somebody other than the one who did it. Name only people the record names.",
  },
} as const;

const IMPROVE = "quality-improvement-", JUDGED = "quality-judgement-";
const SITTING = "quality-review", FIXES = "fix-late-or-not-checked", CHANGES = "changes-that-could-harm-quality";
/** The measures under review: agreed, and with a figure to set the new one beside. */
const measures = (f: Facts): readonly Rec[] => all(f, Metric).filter((m) => m.value["status"] === "active" && counted(f).some((r) => r.value["metric"] === m.id));
const readings = (f: Facts): readonly Rec[] => newest(f, 2).filter((r) => measures(f).some((m) => m.id === r.value["metric"]));
const due = (f: Facts): readonly Rec[] => measures(f).filter((m) => !counted(f).some((r) => r.value["metric"] === m.id && r.value["as_of"] === lastMonth(f.today).last));
const readingOf = (r: Rec, f: Facts): Rec | undefined => measures(f).find((m) => r.id === `${m.id}-${lastMonth(f.today).last}`);
/** Whether a record belongs to the review of the month that is over: its id begins as this activity's do, and its day comes after that month. */
const ofThisReview = (start: string) => (r: Rec, f: Facts): boolean => r.id.startsWith(start) && r.id.slice(start.length) > lastMonth(f.today).last;
/** The decision of this review, once a person made it. */
const decision = (f: Facts): Rec | undefined => all(f, DecisionRecord).find((r) => ofThisReview(REVIEW)(r, f) && r.value["status"] === "decided");
/** The day of the review before this one, or nothing when this is the first. */
const lastReview = (f: Facts): string => all(f, DecisionRecord).filter((r) => r.id.startsWith(REVIEW) && !ofThisReview(REVIEW)(r, f)).map((r) => r.id.slice(REVIEW.length)).toSorted().at(-1) ?? "";
const wentWrong = (f: Facts): readonly Rec[] => all(f, Postmortem).filter((r) => (textOf(r, "date") ?? "") > lastReview(f));
type Step = { readonly due?: string; readonly done?: string };
/** Whether a fix has a step past its day, or has every step done and no day on which somebody checked that it worked. */
const needsLook = (r: Rec, today: string): boolean => {
  const steps = listOf<Step>(r, "steps");
  return r.value["status"] !== "cancelled" && (steps.some((s) => s.done === undefined && s.due !== undefined && s.due < today) || (steps.length > 0 && steps.every((s) => s.done !== undefined) && r.value["verified_on"] === undefined));
};
const facts = (f: Facts) => ({
  today: f.today,
  measures: show(measures(f), "name", "attribute", "unit", "target"), readings: show(readings(f), "metric", "as_of", "value", "count"),
  goals: show(all(f, Goal).filter((r) => r.value["status"] === "active" || r.value["status"] === "dropped"), "statement", "status", "due"),
  went_wrong: show(wentWrong(f), "title", "date", "contributing_causes", "lessons"),
  audits: show(all(f, Audit), "title", "scope", "status", "conclusion"),
  fixes: show(all(f, CorrectiveAction).filter((r) => r.value["status"] !== "cancelled"), "title", "status", "steps", "verified_on"),
  compared: show(all(f, BenchmarkComparison), "metric", "as_of", "our_value", "median", "our_position", "comparable"),
});
const READ = [Goal, Postmortem, Audit, CorrectiveAction, BenchmarkComparison];

export const reviewQuality = activity({
  title: "Assess the EQMS performance",
  entry: { says: `${placeOf(Metric)} holds a measure that is active, and ${placeOf(MetricReading)} holds a counted reading of it`, reads: [placeOf(Metric), placeOf(MetricReading)], holds: (f) => measures(f).length > 0 },
  exit: leftBehind("one judgement says whether looking after quality works well enough, and one decision says what changes", [
    {
      record: MetricReading, which: (r, f) => readingOf(r, f) !== undefined, fields: ["id", "metric", "as_of", "value", "count", "source"], unless: "each measure has a figure for the month",
      wrong: (r, f) => (readingOf(r, f)?.value["defined_on"] !== undefined && r.value["definition_version"] === undefined ? "has no definition_version" : null),
    },
    { record: DecisionRecord, which: ofThisReview(REVIEW), fields: ["id", "question", "options", "answer", "reasons", "decided_by", "decided_at", "status"] },
    { record: Project, which: ofThisReview(IMPROVE), fields: ["id", "name", "purpose", "kind", "sponsor", "manager", "ends", "decision", "status"], unless: "nothing is to change that daily work cannot carry" },
    { record: Request, which: requestsFor(Meeting, SITTING), fields: RAISED, unless: "the review is held alone" },
    { record: Request, which: requestsFor(CorrectiveAction, FIXES), fields: RAISED, unless: "no fix is late or waits to be checked" },
    { record: Request, which: requestsFor(Risk, CHANGES), fields: RAISED, unless: "nothing is about to change" },
    { record: PerformanceAssessment, which: ofThisReview(JUDGED), fields: ["id", "subject", "period_start", "period_end", "assessed_on", "assessed_by", "judgement", "readings"] },
  ], READ),
  tasks: {
    ...Object.fromEntries(requestInTheirWords({
      title: "Prepare the ask for a sitting on quality", from: "13.3.4.5", wants: Meeting, subject: SITTING, reads: [Metric, MetricReading], mayRead: [Goal],
      question: { id: "sitting", text: "On what day will you go through how quality stands, and who should be there? Say no when you do it alone." },
      due: (f) => [{ basis: [...basisOf(Metric, measures(f)), ...basisOf(Goal, goals(f))] }],
    }).map((t, n) => [`13.3.4.5.N${1 + n}`, t])),
    "13.3.4.5.N3": leaving(task.code.compute({
      title: "Prepare the reading of each measure that is due", act: create(MetricReading), reads: [Metric, MetricReading],
      compute: (f) => due(f).map((m) => {
        const as_of = lastMonth(f.today).last, id = `${m.id}-${as_of}`;
        return { id, value: { id, metric: m.id, as_of, ...(m.value["defined_on"] === undefined ? {} : { definition_version: m.value["defined_on"] }) } };
      }),
    }), ["value", "count", "source"]),
    "13.3.4.5.N4": task.person({
      title: "Count each figure that is due", act: create(MetricReading), reads: [Metric, MetricReading], only: (r, f) => readingOf(r, f) !== undefined,
      asks: { id: "figure", text: "What was this figure for the month, counted the way the measure says? How many did you count, and where did you count it from?" },
      shows: (r, f) => { const m = readingOf(r, f); return [m?.value["name"], m?.value["measurement_function"]].filter((x) => typeof x === "string").join(": "); },
      fill: ["value", "count", "source"], confirm: {},
    }),
    "13.3.4.5.N5": leaving(task.worker.generate({
      title: "Set out what the facts point to", act: create(DecisionRecord, "id", { ids: [REVIEW] }), reads: [Metric, MetricReading], mayRead: READ, prompt: prompts.whatTheFactsPointTo, fills: ["options"],
      each: (f) => (decision(f) ? [] : [{
        about: `${REVIEW}${f.today}`, inputs: facts(f),
        fixed: { id: `${REVIEW}${f.today}`, question: "Does the way we look after quality work well enough, and what do we change?", status: "open" },
      }]),
    }), ["answer", "reasons", "decided_by"]),
    "13.3.4.5.N6": task.person({
      title: "Decide what to change about quality", act: create(DecisionRecord, "id", { ids: [REVIEW] }), reads: [Metric, MetricReading], mayRead: READ,
      only: (r, f) => ofThisReview(REVIEW)(r, f) && r.value["status"] === "open",
      asks: { id: "review", text: "Is it good enough? What will you change, if anything? Which of these facts settled it for you, and who made this decision?" },
      fill: ["answer", "reasons", "decided_by"], confirm: (_r, f) => ({ status: "decided", decided_at: f.today }),
    }),
    "13.3.4.5.N7": leaving(task.code.compute({
      title: "Prepare the judgement of the whole", act: create(PerformanceAssessment, "id", { ids: [JUDGED] }), reads: [MetricReading, Metric, DecisionRecord],
      compute: (f) => {
        const d = decision(f), { first, last } = lastMonth(f.today);
        if (!d) return [];
        const id = `${JUDGED}${d.id.slice(REVIEW.length)}`;
        return [{ id, value: { id, subject: "How we look after quality", period_start: first, period_end: last, assessed_on: f.today, assessed_by: d.value["decided_by"], readings: readings(f).map((r) => r.id) } }];
      },
    }), ["judgement"]),
    "13.3.4.5.N8": task.person({
      title: "Judge whether it is good enough", act: create(PerformanceAssessment, "id", { ids: [JUDGED] }), reads: [MetricReading, Metric, DecisionRecord], only: ofThisReview(JUDGED),
      asks: { id: "judgement", text: "Taken as a whole, is the way you look after quality good enough? Say met, partly met or not met, or unclear when the facts do not settle it." },
      fill: ["judgement"], confirm: (_r, f) => ({ assessed_on: f.today }),
    }),
    "13.3.4.5.N9": leaving(task.code.compute({
      title: "Prepare the improvement the review agreed", act: create(Project, "id", { ids: [IMPROVE] }), reads: [DecisionRecord, Metric, MetricReading],
      compute: (f) => {
        const d = decision(f);
        if (!d) return [];
        const id = `${IMPROVE}${d.id.slice(REVIEW.length)}`;
        return [{ id, value: { id, kind: "process", decision: d.id, status: "proposed" } }];
      },
    }), ["name", "purpose", "sponsor", "manager", "ends"]),
    "13.3.4.5.N10": task.person({
      title: "Say what the improvement is", act: create(Project, "id", { ids: [IMPROVE] }), reads: [DecisionRecord, Metric, MetricReading], only: (r, f) => ofThisReview(IMPROVE)(r, f) && r.value["status"] === "proposed",
      asks: { id: "improvement", text: "Is there something to change that is too big for daily work? What will you call it, what will be better once it is done, who answers for whether it helps, who does it, and by what day? Say no when there is nothing." },
      fill: ["name", "purpose", "sponsor", "manager", "ends"], confirm: {},
    }),
    "13.3.4.5.N11": request({
      title: "Ask for each fix that is late or not checked", from: "13.3.4.5", wants: CorrectiveAction, subject: FIXES, reads: [], mayRead: [CorrectiveAction], prompt: prompts.fixToFollowUp,
      due: (f) => all(f, CorrectiveAction).filter((r) => needsLook(r, f.today)).map((r) => ({ of: r.id, inputs: { today: f.today, fix: show([r], "title", "status", "owner", "steps") }, basis: basisOf(CorrectiveAction, [r]) })),
    }),
    ...Object.fromEntries(requestInTheirWords({
      title: "Prepare the ask for what could make the work worse", from: "13.3.4.5", wants: Risk, subject: CHANGES, reads: [], mayRead: [Postmortem, DecisionRecord],
      question: { id: "changes", text: "What is about to change that could make your work worse, such as new people, a new supplier or a busy season? What could it lead to? Say no when nothing is." },
      due: (f) => [{ basis: basisOf(Postmortem, wentWrong(f)) }],
    }).map((t, n) => [`13.3.4.5.N${12 + n}`, t])),
  },
});
