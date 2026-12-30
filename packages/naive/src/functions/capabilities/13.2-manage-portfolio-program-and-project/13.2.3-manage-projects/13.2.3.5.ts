// 13.2.3.5 "Review and report project performance": how far each running project is off what was agreed. A person brings the
// project up to date, code reads each measure, and where a measure calls for it a person judges it and decides.

import { create, modify, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, task, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { PerformanceAssessment } from "../../../../records/types/performance-assessment.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { versionOf } from "../../../../store/records.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor, stillToSay } from "../../activity-parts.ts";

export const prompts = {
  whyItMoved: {
    id: "whyItMoved",
    text: "This project is further off what was agreed than its measure allows. As the causes, say what explains it, each as a condition and never as a person, with what on record shows it. Use only the open problems, the dates, what the project waits on and the readings. As what it leads to, say in a sentence or two what follows if nothing changes, for this project and for the larger piece of work it belongs to when it names one.",
  },
  offCourse: {
    id: "offCourse",
    text: "This project is further off what was agreed than its measure allows without a decision. As the question, ask whether it goes on as agreed: say how far off it is by the reading just taken, what it is now expected to cost beside its budget, and whether it has got worse since the reading before. Say nothing about which way it is going when there is no reading before. As the options, give more time, more money, a smaller result and stopping, each with what it means for this project. For more money, say whether the budget has it, or that nobody knows when its lines are null. Do not say which is best, because a person chooses.",
  },
  stillWaits: {
    id: "stillWaits",
    text: "This project waits on other work or on something outside it. Ask for a risk: say what it still waits on, what happens to the project when that does not come, and what is being done about it as far as the open problems say. State no chance and no cost.",
  },
  backOnCourse: {
    id: "backOnCourse",
    text: "This project is off what was agreed. Ask for the steps that bring it back, or that close it when the decision given says to stop. Give each step one person and a day. Use the dates, the open problems and the decision you are given, and name only people you are given.",
  },
} as const;

type Money = { readonly value: number; readonly currency: string };
type Work = {
  readonly name: string; readonly status?: string; readonly portfolio?: string; readonly starts?: string; readonly budget?: Money; readonly cost_to_date?: Money; readonly milestones?: readonly { readonly due: string; readonly met?: string }[];
  readonly acceptance?: readonly { readonly accepted_on?: string }[]; readonly dependencies?: readonly { readonly side: string; readonly closed?: string }[];
};
type Measure = { readonly name: string; readonly unit: string; readonly entity?: string; readonly status?: string; readonly target?: { readonly direction: string }; readonly bands?: { readonly warning?: number; readonly breach?: number } };
type Reading = { readonly metric: string; readonly entity?: string; readonly as_of: string; readonly value: number; readonly scenario?: string };
const work = (r: Rec): Work => r.value as Work;
const measure = (r: Rec): Measure => r.value as Measure;
const reading = (r: Rec): Reading => r.value as Reading;
const show = (rs: readonly Rec[], ...fields: readonly string[]) => rs.map((r) => Object.fromEntries(["id", ...fields].flatMap((k) => (r.value[k] === undefined ? [] : [[k, r.value[k]]]))));

const PROJECTS = placeOf(Project), METRICS = placeOf(Metric), REVIEW = "project-review", WAITS = "project-waits", OFF = "project-off-course";
/** The projects that run. One that others name as their program is reviewed as a program, in 13.2.2.4. */
const running = (f: Facts): readonly Rec[] => all(f, Project).filter((r) => work(r).status === "active" && !all(f, Project).some((x) => work(x).portfolio === r.id));
/** The measures of how far off one project is. For each of them less is better, which tells them from a figure about all the projects together. */
const measures = (f: Facts): readonly Rec[] => all(f, Metric).filter((r) => measure(r).entity === "project" && measure(r).status !== "retired" && measure(r).target?.direction === "down");
/** What a measure reads on a project today, by its unit, or null when the project holds nothing it could be read from. */
const valueOn = (p: Work, m: Measure, today: string): number | null => {
  if (m.unit === "dates") return p.milestones ? p.milestones.filter((d) => d.due < today && (d.met === undefined || d.met > d.due)).length : null;
  if (m.unit === "percent") return p.acceptance?.length ? Math.round(p.acceptance.filter((a) => a.accepted_on === undefined).length / p.acceptance.length * 100) : null;
  return p.budget?.currency === m.unit && p.cost_to_date?.currency === m.unit ? Math.max(0, p.cost_to_date.value - p.budget.value) : null;
};
type Pair = { readonly project: Rec; readonly metric: Rec; readonly value: number };
/** Each running project with each measure that can be read on it. */
const pairs = (f: Facts): readonly Pair[] => running(f).flatMap((project) => measures(f).flatMap((metric) => { const value = valueOn(work(project), measure(metric), f.today); return value === null ? [] : [{ project, metric, value }]; }));
const reviewable = (f: Facts): readonly Rec[] => running(f).filter((p) => pairs(f).some((x) => x.project.id === p.id));
const toReview: Guard = {
  says: `${PROJECTS} holds a project that is active, and ${METRICS} a measure in use of how far off it is`, reads: [PROJECTS, METRICS], holds: (f) => pairs(f).length > 0,
  lacks: (f) => (running(f).length ? `${METRICS} holds a measure in use that can be read on ${running(f).map((r) => work(r).name).join(" and ")}. What should this project be judged on: how many dates may it miss, or how much over its budget may it go, before you want to be told?` : `${PROJECTS} holds a project that is active`),
};

const DAY = /\d{4}-\d{2}-\d{2}$/, A_DAY = 86_400_000;
/** Whether a day is one of the last seven. A person may answer the questions of one review on different days, and it is still that review. */
const thisReview = (day: string | undefined, today: string): boolean => day !== undefined && day <= today && Date.parse(today) - Date.parse(day) < 7 * A_DAY;
const ofThisReview = (r: Rec, f: Facts): boolean => r.id.startsWith(`${REVIEW}-`) && thisReview(DAY.exec(r.id)?.[0], f.today);
const about = (f: Facts, type: typeof DecisionRecord | typeof PerformanceAssessment, p: Rec): Rec | undefined => all(f, type).find((r) => ofThisReview(r, f) && r.id.replace(DAY, "") === `${REVIEW}-${p.id}-`);
/** The readings of a measure on a project that were counted and not forecast, the last one first. */
const counted = (f: Facts, metric: string, project: string): readonly Rec[] => all(f, MetricReading)
  .filter((r) => reading(r).metric === metric && reading(r).entity === project && (reading(r).scenario ?? "actual") === "actual").toSorted((a, b) => (reading(a).as_of < reading(b).as_of ? 1 : -1));
/** The reading of this review, and the one of the review before it. */
const taken = (f: Facts, x: Pair): Rec | undefined => counted(f, x.metric.id, x.project.id).find((r) => thisReview(reading(r).as_of, f.today));
const before = (f: Facts, metric: string, project: string, day: string): Rec | undefined => counted(f, metric, project).find((r) => reading(r).as_of < day);
const nextDay = (day: string): string => new Date(Date.parse(day) + A_DAY).toISOString().slice(0, 10);
/** The first day a reading covers: the day after the reading before it, or the day the project started. */
const from = (f: Facts, metric: string, project: Rec, day: string): string | undefined => { const last = before(f, metric, project.id, day); return last ? nextDay(reading(last).as_of) : work(project).starts; };
/** The measures of a project whose reading in this review is above the point where they give a warning, or call for a decision. */
const above = (f: Facts, p: Rec, band: "warning" | "breach"): readonly { readonly metric: Rec; readonly reading: Rec }[] => pairs(f).filter((x) => x.project.id === p.id).flatMap((x) => {
  const at = measure(x.metric).bands?.[band], r = taken(f, x);
  return r && at !== undefined && reading(r).value > at ? [{ metric: x.metric, reading: r }] : [];
});
const off = (f: Facts, band: "warning" | "breach"): readonly Rec[] => reviewable(f).filter((p) => above(f, p, band).length > 0);
/** The readings of this review as the model is shown them, each beside the one before it. */
const readings = (f: Facts, p: Rec) => above(f, p, "warning").map((x) => {
  const last = before(f, x.metric.id, p.id, reading(x.reading).as_of);
  return { measure: measure(x.metric).name, unit: measure(x.metric).unit, value: reading(x.reading).value, limits: measure(x.metric).bands, before: last ? { value: reading(last).value, as_of: reading(last).as_of } : null };
});
/** What the budget that runs today sets aside for projects from now on. Its lines are null when no budget runs today, and then nobody knows. */
const moneyLeft = (f: Facts) => {
  const now = f.today.slice(0, 7), b = all(f, Budget).map((r) => r.value as { readonly currency: string; readonly start: string; readonly end: string; readonly scenario?: string; readonly lines?: readonly { readonly category: string; readonly period: string; readonly amount: number }[] })
    .find((x) => (x.scenario ?? "base") === "base" && x.start <= now && now <= x.end);
  return { category: "projects", currency: b?.currency, lines: b ? (b.lines ?? []).filter((l) => l.category === "projects" && l.period >= now).map(({ period, amount }) => ({ period, amount })) : null };
};
const waiting = (p: Rec): boolean => (work(p).dependencies ?? []).some((d) => d.side === "waits-on" && d.closed === undefined);

export const review = activity({
  title: "Review and report project performance",
  entry: toReview,
  exit: leftBehind("each project that runs is up to date and has a reading, and one that is off course has a judgement, a decision and steps where they are due", [
    {
      record: MetricReading, which: (r, f) => measures(f).some((m) => r.id.startsWith(`${m.id}-`)) && (r.value["as_of"] === undefined || thisReview(reading(r).as_of, f.today)), fields: ["id", "metric", "entity", "as_of", "value", "source", "inputs"],
      wrong: (r, f) => { const p = running(f).find((x) => x.id === reading(r).entity); return r.value["period_start"] === undefined && p && from(f, reading(r).metric, p, reading(r).as_of) !== undefined ? "has no period_start, and the records say from when it counts" : null; },
    },
    { record: Project, which: (r, f) => all(f, MetricReading).some((x) => reading(x).entity === r.id && thisReview(reading(x).as_of, f.today)), fields: ["forecast_cost", "milestones", "issues"] },
    { record: PerformanceAssessment, which: ofThisReview, fields: ["id", "subject", "record", "assessed_on", "assessed_by", "judgement", "causes", "leads_to", "readings"], unless: "no reading is above the point where its measure gives a warning" },
    { record: DecisionRecord, which: ofThisReview, fields: ["id", "question", "options", "answer", "reasons", "decided_by", "decided_at", "status"], unless: "no reading is above the point where its measure calls for a decision" },
    { record: Request, which: requestsFor(Risk, WAITS), fields: RAISED, unless: "the project waits on nothing" },
    { record: Request, which: requestsFor(CorrectiveAction, OFF), fields: RAISED, unless: "no reading is above the point where its measure gives a warning" },
  ], [Budget]),
  tasks: {
    "13.2.3.5.N1": task.person({
      title: "Bring the project up to date", act: modify(Project, ["forecast_cost", "milestones", "issues"]), reads: [Project, Metric], mayRead: [MetricReading],
      asks: { id: "upToDate", text: "With what you know today, what will the whole project have cost when it is finished? Which of these dates were met, and on which day? What is holding it up, who is dealing with each of these, by when, and which are settled?" },
      fill: ["forecast_cost", "milestones", "issues"], confirm: () => ({}), only: (r, f) => pairs(f).some((x) => x.project.id === r.id && !taken(f, x)),
    }),
    "13.2.3.5.N2": task.code.compute({
      title: "Read how far off each project is", act: create(MetricReading), reads: [Project, Metric], mayRead: [MetricReading],
      compute: (f) => pairs(f).filter((x) => !taken(f, x)).map(({ project, metric, value }) => {
        const id = `${metric.id}-${project.id}-${f.today}`, start = from(f, metric.id, project, f.today);
        return { id, value: { id, metric: metric.id, entity: project.id, as_of: f.today, ...(start === undefined ? {} : { period_start: start }), value, source: "the project record", inputs: [{ route: `${PROJECTS}/${project.id}`, version: versionOf(project.value) }] } };
      }),
    }),
    "13.2.3.5.N3": leaving(task.worker.generate({
      title: "Say why the project moved and what that does", act: create(PerformanceAssessment, "id", { ids: [REVIEW] }), reads: [Project, Metric, MetricReading], prompt: prompts.whyItMoved, fills: ["causes", "leads_to"],
      each: (f) => off(f, "warning").filter((p) => !about(f, PerformanceAssessment, p)).map((p) => {
        const id = `${REVIEW}-${p.id}-${f.today}`;
        return {
          about: id, inputs: { today: f.today, project: show([p], "name", "purpose", "portfolio", "ends", "deliverables", "milestones", "issues", "dependencies")[0], readings: readings(f, p) },
          fixed: { id, subject: work(p).name, record: `project/${p.id}`, assessed_on: f.today, readings: above(f, p, "warning").map((x) => x.reading.id) },
        };
      }),
    }), ["judgement", "assessed_by"]),
    "13.2.3.5.N4": task.person({
      title: "Judge how the project does", act: create(PerformanceAssessment, "id", { ids: [REVIEW] }), reads: [Project, Metric, MetricReading],
      only: stillToSay([REVIEW], ["judgement", "assessed_by"]), asks: { id: "judge", text: "How well does this project keep to what was agreed: met, partly met, not met, or unclear because the facts do not settle it? And who judged it?" }, fill: ["judgement", "assessed_by"], confirm: {},
    }),
    "13.2.3.5.N5": leaving(task.worker.generate({
      title: "Put the question whether the project goes on", act: create(DecisionRecord, "id", { ids: [REVIEW] }), reads: [Project, Metric, MetricReading], mayRead: [Budget], prompt: prompts.offCourse, fills: ["question", "options"],
      each: (f) => off(f, "breach").filter((p) => !about(f, DecisionRecord, p)).map((p) => {
        const id = `${REVIEW}-${p.id}-${f.today}`;
        return { about: id, inputs: { today: f.today, project: show([p], "name", "purpose", "ends", "deliverables", "milestones", "budget", "cost_to_date", "forecast_cost", "issues")[0], readings: readings(f, p), budget: moneyLeft(f) }, fixed: { id, status: "open" } };
      }),
    }), ["answer", "reasons", "decided_by"]),
    "13.2.3.5.N6": task.person({
      title: "Decide whether the project goes on, changes or stops", act: create(DecisionRecord, "id", { ids: [REVIEW] }), reads: [Project, Metric, MetricReading], mayRead: [Budget],
      only: stillToSay([REVIEW], ["answer", "reasons", "decided_by"]), asks: { id: "goesOnAnswer", text: "What do you agree to: a later date, more money, less to deliver, or stopping? Why is that better than the other three, and who decided it?" },
      fill: ["answer", "reasons", "decided_by"], confirm: (_r, f) => ({ status: "decided", decided_at: f.today }),
    }),
    "13.2.3.5.N7": request({
      title: "Ask for the risk of what the project waits on", from: "13.2.3.5", wants: Risk, subject: WAITS, reads: [Project], mayRead: [Metric], prompt: prompts.stillWaits,
      due: (f) => reviewable(f).filter(waiting).map((p) => ({ of: p.id, inputs: { project: show([p], "name", "ends", "dependencies", "issues")[0] }, basis: basisOf(Project, [p]) })),
    }),
    "13.2.3.5.N8": request({
      title: "Ask for the steps that bring the project back", from: "13.2.3.5", wants: CorrectiveAction, subject: OFF, reads: [Project, Metric, MetricReading], mayRead: [DecisionRecord], prompt: prompts.backOnCourse,
      due: (f) => off(f, "warning").map((p) => ({
        of: p.id, inputs: { today: f.today, project: show([p], "name", "manager", "sponsor", "ends", "milestones", "issues", "budget", "cost_to_date")[0], readings: readings(f, p), decision: about(f, DecisionRecord, p)?.value["answer"] ?? null },
        basis: [...basisOf(Project, [p]), ...basisOf(Metric, above(f, p, "warning").map((x) => x.metric))],
      })),
    }),
  },
});
