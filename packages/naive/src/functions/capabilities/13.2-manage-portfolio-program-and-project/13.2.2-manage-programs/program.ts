// capabilities 13.2.2 "Manage programs". packages/naive/importers/generate-programs.ts wrote its skeleton from the element
// tree (B15, EE-340); its guards, checks, tasks and prompts are written here by pull request.
//
// 13.2.2.4 does what ./writes.ts says of it. The other three are not written yet.
//
// A program is a project that stands for a group of them. A person says first what is in the way of more than one project,
// then judges how the program stands, then decides what changes, so each answer rests on the one before it.

import { e13_2_2 } from "./element.ts";
import { create, modify, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, changed, process, task, unchecked, unwritten, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { PerformanceAssessment } from "../../../../records/types/performance-assessment.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor, stillToSay } from "../../activity-parts.ts";

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  howItStands: {
    id: "howItStands",
    text: "Say in a few lines how this program stands from its start until today: what is strong and where it falls short. Use the dates that were met and missed, the money spent beside the budget, and what the readings show beside what was promised. A reading whose scenario is forecast is what is expected, so never count it as reached. Say so when nothing has been counted yet, when no goal is on record, or when nobody has agreed to the goal yet. Give no advice.",
  },
  goesOn: {
    id: "goesOn",
    text: "This program is under review. As the question, say what has been reached so far and ask whether this group of projects goes on as it is, given the goal it is for. As the options, give going on as agreed, and each change that a late, dear or stuck project calls for, such as dropping one so that another can finish. A reading whose scenario is forecast is what is expected and not what was reached. Say so when nothing has been counted yet. When no goal is on record, say that nobody can tell whether the projects are worth it, and when its status is proposed, say that no one has settled it yet. Do not say which option is best, because a person chooses.",
  },
  lateRisk: {
    id: "lateRisk",
    text: "Milestones of this program are past their day and not met. Ask for a risk: say which are late, what waits on them, above all where one project waits on another, and what could stop the program from reaching its goal by the day it ends. State no chance and no cost that the records do not give.",
  },
} as const;

type Milestone = { readonly id: string; readonly name: string; readonly due: string; readonly met?: string };
type Work = {
  readonly name: string; readonly status?: string; readonly portfolio?: string; readonly starts?: string; readonly serves?: readonly string[]; readonly milestones?: readonly Milestone[];
  readonly dependencies?: readonly { readonly on: string; readonly side: string }[]; readonly benefits?: readonly { readonly metric?: string }[];
};
type Reading = { readonly metric: string; readonly as_of: string; readonly value: number; readonly scenario?: string };
const work = (r: Rec): Work => r.value as Work;
const reading = (r: Rec): Reading => r.value as Reading;
const show = (rs: readonly Rec[], ...fields: readonly string[]) => rs.map((r) => Object.fromEntries(["id", ...fields].flatMap((k) => (r.value[k] === undefined ? [] : [[k, r.value[k]]]))));

const PROJECTS = placeOf(Project), REVIEW = "program-review", LATE = "late-program";
/** What a program waits on that is named by an id, as another project is. */
const waitsOn = (r: Rec): readonly string[] => (work(r).dependencies ?? []).filter((d) => d.side === "waits-on" && /^[a-z0-9-]+$/.test(d.on)).map((d) => d.on);
/** The projects of a program: those that name it, and those it waits on. */
const partsOf = (f: Facts, program: Rec): readonly Rec[] => all(f, Project).filter((r) => r.id !== program.id && (work(r).portfolio === program.id || waitsOn(program).includes(r.id)));
/** The programs that run: a project others name as theirs, or one that belongs to no other and waits on two or more of them. */
const programs = (f: Facts): readonly Rec[] => all(f, Project).filter((r) => work(r).status === "active"
  && (all(f, Project).some((x) => work(x).portfolio === r.id) || (work(r).portfolio === undefined && waitsOn(r).length > 1)));
const dated = (f: Facts): readonly Rec[] => programs(f).filter((r) => (work(r).milestones ?? []).length > 0);
const toReview: Guard = {
  says: `${PROJECTS} holds a program that is active and has dates to be held to`, reads: [PROJECTS], holds: (f) => dated(f).length > 0,
  lacks: (f) => { const rs = programs(f); return rs.length ? `${PROJECTS} says no dates for ${rs.map((r) => work(r).name).join(" and ")}. Which dates should these projects have met by now, and which come next?` : `${PROJECTS} holds a program that is active, which other projects belong to`; },
};

const DAY = /\d{4}-\d{2}-\d{2}$/;
/** Whether an id ends with one of the last seven days. A person may answer the questions of one review on different days, and it is still that review. */
const thisReview = (id: string, today: string): boolean => { const day = DAY.exec(id)?.[0]; return day !== undefined && day <= today && Date.parse(today) - Date.parse(day) < 7 * 86_400_000; };
const reviewed = (type: typeof DecisionRecord | typeof PerformanceAssessment) => (f: Facts, program: Rec): boolean => all(f, type).some((r) => r.id.replace(DAY, "") === `${REVIEW}-${program.id}-` && thisReview(r.id, f.today));
const decided = reviewed(DecisionRecord), judged = reviewed(PerformanceAssessment);
const ofThisReview = (r: Rec, f: Facts): boolean => r.id.startsWith(`${REVIEW}-`) && thisReview(r.id, f.today);

/** The goals a program is for: the ones it names, or the business's own when it names none. One that was given up is left out. */
const goalsOf = (f: Facts, program: Rec): readonly Rec[] => {
  const live = all(f, Goal).filter((r) => r.value["status"] !== "dropped" && r.value["status"] !== "superseded"), named = live.filter((r) => work(program).serves?.includes(r.id));
  return named.length ? named : live.filter((r) => r.value["kind"] === "venture");
};
/** The last reading of each measure the program or its projects promised something on. A count comes before a forecast. */
const readingsOf = (f: Facts, program: Rec): readonly Rec[] => {
  const promised = new Set([program, ...partsOf(f, program)].flatMap((r) => work(r).benefits ?? []).flatMap((b) => b.metric ?? []));
  const counted = (r: Rec): boolean => (reading(r).scenario ?? "actual") === "actual";
  return [...promised].flatMap((m) => { const rs = all(f, MetricReading).filter((r) => reading(r).metric === m).toSorted((a, b) => (reading(a).as_of < reading(b).as_of ? 1 : -1)); return rs.find(counted) ?? rs[0] ?? []; });
};
/** All a review is written from. */
const inputs = (f: Facts, program: Rec) => {
  const fields = ["name", "purpose", "status", "starts", "ends", "milestones", "budget", "cost_to_date", "dependencies", "benefits", "issues"];
  return { today: f.today, program: show([program], ...fields)[0], projects: show(partsOf(f, program), ...fields), goals: show(goalsOf(f, program), "statement", "status"), readings: readingsOf(f, program).map((r) => ({ ...reading(r), scenario: reading(r).scenario ?? "actual" })) };
};
const late = (f: Facts, program: Rec): readonly Milestone[] => (work(program).milestones ?? []).filter((m) => m.due < f.today && m.met === undefined);

export const program = process(e13_2_2, {
  title: "Manage programs",
  activities: {
    "13.2.2.1": activity({
      title: "Establish program structure and approach",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.2.2.2": activity({
      title: "Manage program stakeholders and partners",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.2.2.3": activity({
      title: "Manage program execution",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.2.2.4": activity({
      title: "Review and report program performance",
      entry: toReview,
      exit: leftBehind("a person said what is in the way, judged how the program stands and decided whether it goes on", [
        { record: DecisionRecord, which: ofThisReview, fields: ["id", "question", "options", "answer", "reasons", "decided_by", "decided_at", "status"] },
        { record: Project, which: (r, f) => dated(f).some((p) => p.id === r.id), fields: ["issues"] },
        {
          record: PerformanceAssessment, which: ofThisReview, fields: ["id", "subject", "record", "period_end", "assessed_on", "assessed_by", "judgement", "summary", "readings"],
          wrong: (r, f) => (r.value["period_start"] === undefined && dated(f).some((p) => `project/${p.id}` === r.value["record"] && work(p).starts !== undefined) ? "has no period_start, and the program says when it started" : null),
        },
        { record: Request, which: requestsFor(Risk, LATE), fields: RAISED, unless: "no milestone of the program is late" },
      ], [Goal, MetricReading]),
      tasks: {
        "13.2.2.4.N1": task.person({
          title: "Say what is in the way of more than one project", act: modify(Project, ["issues"]), reads: [Project], mayRead: [DecisionRecord],
          asks: { id: "inTheWay", text: "Is anything in the way of more than one of these projects? If so, who will deal with it, and by when? Leave the list empty when nothing is." },
          fill: ["issues"], confirm: () => ({}), only: (r, f) => dated(f).some((p) => p.id === r.id) && !decided(f, r),
          shows: (r, f) => { const parts = partsOf(f, r); return parts.length ? `${work(r).name} is made of ${parts.map((p) => work(p).name).join(", ")}` : work(r).name; },
        }),
        "13.2.2.4.N2": leaving(task.worker.generate({
          title: "Say how the program stands", act: create(PerformanceAssessment, "id", { ids: [REVIEW] }), reads: [Project], mayRead: [Goal, MetricReading], prompt: prompts.howItStands, fills: ["summary"],
          each: (f) => dated(f).filter((p) => !judged(f, p)).map((p) => {
            const id = `${REVIEW}-${p.id}-${f.today}`, starts = work(p).starts;
            return { about: id, inputs: inputs(f, p), fixed: {
              id, subject: work(p).name, record: `project/${p.id}`, ...(starts === undefined ? {} : { period_start: starts }), period_end: f.today, assessed_on: f.today,
              readings: readingsOf(f, p).filter((r) => (reading(r).scenario ?? "actual") === "actual").map((r) => r.id),
            } };
          }),
        }), ["judgement", "assessed_by"]),
        "13.2.2.4.N3": task.person({
          title: "Judge how the program does", act: create(PerformanceAssessment, "id", { ids: [REVIEW] }), reads: [Project], mayRead: [Goal, MetricReading],
          only: stillToSay([REVIEW], ["judgement", "assessed_by"]), asks: { id: "judge", text: "How well does this program do what it promised: met, partly met, not met, or unclear because the facts do not settle it? And who judged it?" }, fill: ["judgement", "assessed_by"], confirm: {},
        }),
        "13.2.2.4.N4": leaving(task.worker.generate({
          title: "Put the question whether the program goes on", act: create(DecisionRecord, "id", { ids: [REVIEW] }), reads: [Project], mayRead: [Goal, MetricReading], prompt: prompts.goesOn, fills: ["question", "options"],
          each: (f) => dated(f).filter((p) => !decided(f, p)).map((p) => { const id = `${REVIEW}-${p.id}-${f.today}`; return { about: id, inputs: inputs(f, p), fixed: { id, status: "open" } }; }),
        }), ["answer", "reasons", "decided_by"]),
        "13.2.2.4.N5": task.person({
          title: "Decide whether the program goes on, changes or stops", act: create(DecisionRecord, "id", { ids: [REVIEW] }), reads: [Project], mayRead: [Goal, MetricReading],
          only: stillToSay([REVIEW], ["answer", "reasons", "decided_by"]), asks: { id: "goesOnAnswer", text: "What do you want to change, if anything, about what these projects will do? Why, and what does that do to the other projects in the group? And who decided it?" },
          fill: ["answer", "reasons", "decided_by"], confirm: (_r, f) => ({ status: "decided", decided_at: f.today }),
        }),
        "13.2.2.4.N6": request({
          title: "Ask for the risk of a late program", from: "13.2.2.4", wants: Risk, subject: LATE, reads: [Project], prompt: prompts.lateRisk,
          due: (f) => dated(f).filter((p) => late(f, p).length > 0).map((p) => ({ of: p.id, inputs: { today: f.today, late: late(f, p), program: show([p], "name", "ends", "dependencies", "milestones")[0] }, basis: basisOf(Project, [p]) })),
        }),
      },
    }),
  },
  triggers: [{ kind: "request" }, changed(Goal, ["statement"])],
});
