// capabilities 13.4.4 "Sustain improvement". packages/naive/importers/generate-programs.ts wrote its skeleton from the
// element tree (B15, EE-340); its guards, checks, tasks and prompts are written here by pull request.
//
// Each activity does what ./writes.ts says of it.

import { e13_4_4 } from "./element.ts";
import { create, modify, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, both, changed, process, task, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Postmortem } from "../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { ProcessImprovement } from "../../../../records/types/process-improvement.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { versionOf } from "../../../../store/records.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor, stillToSay } from "../../activity-parts.ts";

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  figureToHold: {
    id: "figureToHold",
    text: "A process was improved, and its measure has no target. Ask for an aim: the figure the process is to reach and hold, in the unit of the measure, and the day it should be there. Use the figure and the day the change promised when it gives them. When it gives none, say that a person has to set them.",
  },
  impact: {
    id: "impact",
    text: "Write impact for the look back at this finished change: who gained or lost by it, and by how much where there is a figure. Set the last figure beside how it was before and beside what was promised. When no figure was taken since, say so, and say that this rests on what people say. When the figure rests on one run, say that it is one run and proves little. Use only what you are given, and name no person.",
  },
  practice: {
    id: "practice",
    text: "Something in how this change was made may be worth repeating elsewhere. Write it up for somebody who was not there. Write title: the practice, in the words somebody would search for. Write issue: the trouble it avoids. Write environment: the kind of change it suits, and where it does not. Write keywords: the stage of a change it belongs to, and the words a person would type to find it. Take the practice from how the change was made and from what went well. A person writes the steps, so leave them out.",
  },
  changedStep: {
    id: "changedStep",
    text: "A process that was improved has slipped back, and a look back that a person has read says why. In steps, write all its steps again in the same order, each with the id it has. Change only the one step that let it slip, so that the cause cannot come back, and leave every other step word for word as it is. In change_note, say what slipped, by how much and past which figure, and which step differs because of it. Use only the figures and causes you are given.",
  },
  repair: {
    id: "repair",
    text: "A process that was improved has slipped back past the figure at which somebody must act. Ask for a plan to put it right. Say how far it slipped. Say why, as a condition of the work and never as a person's fault. When a person has read the look back, its cause is settled. When nobody has read it yet, call the cause likely and make checking it the first step. When there is no look back, say that the cause is not yet known and make finding it the first step. Say who answers for the plan, which is the owner of the process, then each step with who does it and by which day. End with who looks again later to see that it worked, who may not be whoever did the work, and on what day. Every day comes after today.",
  },
  whatSlipped: {
    id: "whatSlipped",
    text: "Write problem, in one or two plain sentences: what is not good enough about this process now. Give the figure it stands at, the figure at which somebody must act, and the target when there is one, each in the unit of the measure. Say what it costs only when a record you are given says so. Do not say why it slipped.",
  },
} as const;

const PROJECTS = placeOf(Project), PROCESSES = placeOf(Process), METRICS = placeOf(Metric), READINGS = placeOf(MetricReading), LOOKS = placeOf(Postmortem);
type Entry = Readonly<Record<string, unknown>>;
const entries = (v: unknown): readonly Entry[] => (Array.isArray(v) ? v as readonly Entry[] : []);
const object = (v: unknown): Entry => (typeof v === "object" && v !== null ? v as Entry : {});
const show = (rs: readonly Rec[], ...fields: readonly string[]) => rs.map((r) => Object.fromEntries(fields.flatMap((k) => (r.value[k] === undefined ? [] : [[k, r.value[k]]]))));

/** The figures taken on a measure, the oldest first. A forecast is no figure of what happened. */
const taken = (metric: string, f: Facts): readonly Rec[] => all(f, MetricReading).filter((r) => r.value["metric"] === metric && (r.value["scenario"] ?? "actual") === "actual")
  .toSorted((a, b) => String(a.value["as_of"]).localeCompare(String(b.value["as_of"])));
const inUse = (f: Facts): readonly Rec[] => all(f, Process).filter((r) => r.value["status"] === "active");
/** The process a measure is read on: the one it names, or the only one in use. With several and no name, nobody can tell. */
const readOn = (m: Rec, f: Facts): Rec | undefined => (m.value["entity"] === undefined ? (inUse(f).length === 1 ? inUse(f)[0] : undefined) : inUse(f).find((p) => p.id === m.value["entity"]));

// 13.4.4.1: how each improved process does now, from where, and when somebody steps in.

const endedOn = (p: Rec): string => String(p.value["closed_on"] ?? p.value["ends"] ?? "");
const promises = (p: Rec): readonly Entry[] => entries(p.value["benefits"]).filter((b) => b["metric"] !== undefined);
/** The changes that were made and promised to move a measure. */
const made = (f: Facts): readonly Rec[] => all(f, Project).filter((p) => p.value["status"] === "completed" && endedOn(p) !== "" && endedOn(p) <= f.today && promises(p).length > 0);
/** The figure a process records about its own runs in the unit of a measure, or null when it records none. */
const figure = (p: Rec, m: Rec): number | null => {
  const now = object(p.value["measures"]), days = now["cycle_time_days"], right = now["first_pass_yield"];
  return m.value["unit"] === "days" && typeof days === "number" ? days : m.value["unit"] === "percent" && typeof right === "number" ? Math.round(right * 1000) / 10 : null;
};
const runs = (p: Rec): number => Number(object(p.value["measures"])["runs"] ?? 0);
/** Each improved process with the change that improved it, its measure and its figure now. */
const watched = (f: Facts) => made(f).flatMap((change) => promises(change).flatMap((promise) => all(f, Metric).filter((m) => m.id === promise["metric"] && m.value["status"] !== "retired").flatMap((m) => {
  const p = readOn(m, f), value = p && runs(p) > 0 ? figure(p, m) : null;
  return p && value !== null ? [{ change, promise, m, p, value }] : [];
})));
/** Where later figures are compared from: the last one before the change ended, or the first look when nothing was read before. */
const startingPoint = (m: Rec, f: Facts) => {
  const change = watched(f).find((w) => w.m.id === m.id)?.change, before = change && taken(m.id, f).filter((r) => String(r.value["as_of"]) < endedOn(change)).at(-1), now = taken(m.id, f).at(-1);
  if (before) { const n = before.value["count"]; return { reading: before.id, why: `The last reading before the change${typeof n === "number" ? `, over ${n} run${n === 1 ? "" : "s"}` : ""}` }; }
  return now ? { reading: now.id, why: "Nothing was read before the change" } : undefined;
};
const WHEN_TO_ACT = ["bands", "decision_criteria", "response"] as const;
/** Whether a person said when to act on a measure, in part or whole. */
const saidWhen = (m: Rec): boolean => m.value["decision_criteria"] !== undefined || m.value["response"] !== undefined;
const HOLDS = "improvement-that-holds";

const changeMade: Guard = { says: `${PROJECTS} holds a change that was made, with the day it ended and the measure it was to move`, reads: [PROJECTS], holds: (f) => made(f).length > 0 };
const worked: Guard = { says: `${PROCESSES} holds the improved process, in use, with what its runs show`, reads: [PROCESSES], holds: (f) => inUse(f).some((p) => runs(p) > 0) };
const measured: Guard = {
  says: `${METRICS} holds the measure the change was to move, still in use, in days or percent, and names the process it is read on when there is more than one`,
  reads: [METRICS, PROJECTS, PROCESSES], holds: (f) => watched(f).length > 0,
};

// 13.4.4.2: what everyone in a finished change had to say, and what is worth repeating.

const LOOK_BACK = "looking-back-on", PRACTICE = "practice-from";
const finished = (f: Facts): readonly Rec[] => all(f, Project).filter((p) => p.value["status"] === "completed" || p.value["status"] === "cancelled");
const changeOf = (look: Rec, f: Facts): Rec | undefined => finished(f).find((p) => p.id === look.value["project"]);
/** The look backs that were started on a finished change and that no person has reviewed yet. */
const started = (f: Facts): readonly Rec[] => all(f, Postmortem).filter((r) => r.id.startsWith(LOOK_BACK) && r.value["status"] === "draft" && changeOf(r, f) !== undefined);
const isStarted = (r: Rec, f: Facts): boolean => started(f).some((s) => s.id === r.id);
const SAID = ["participants", "analysis", "went_well", "contributing_causes", "lessons", "actions"] as const;
/** The last figure on each measure a change promised to move. */
const lastFigures = (p: Rec, f: Facts): readonly Rec[] => promises(p).flatMap((b) => taken(String(b["metric"]), f).slice(-1));
/** The first field that lost something it held when the person was asked, or null. */
const loses = (r: Rec): string | null => {
  const known = (field: string, x: unknown) => JSON.stringify(field === "actions" ? object(x)["action"] : x);
  const lost = (["contributing_causes", "lessons", "actions"] as const).find((k) => { const now = entries(r.value[k]).map((x) => known(k, x)); return entries(r.asked?.[k]).some((x) => !now.includes(known(k, x))); });
  return lost === undefined ? null : `what ${lost} held before has to stay in it. Add to the list and take nothing out`;
};

const changeOver: Guard = { says: `${PROJECTS} holds a change that is over`, reads: [PROJECTS], holds: (f) => finished(f).length > 0 };
const lookStarted: Guard = { says: `${LOOKS} holds the look back that was started when the change ended, and nobody has reviewed it yet`, reads: [LOOKS, PROJECTS], holds: (f) => started(f).length > 0 };

// 13.4.4.3: an improved process that slipped back is put right.

/** Whether a figure is past the point where somebody must act. More is worse unless the measure is meant to go up. */
const past = (m: Rec, value: unknown): boolean => {
  const breach = object(m.value["bands"])["breach"];
  return typeof breach === "number" && typeof value === "number" && (object(m.value["target"])["direction"] === "up" ? value < breach : value > breach);
};
/** Each improved process whose last figure is past that point, over more than one run, with the changes that promised to move its measure. One slow run is not a slide. */
const slipped = (f: Facts) => all(f, Metric).filter((m) => m.value["status"] !== "retired").flatMap((m) => {
  const reading = taken(m.id, f).at(-1), p = readOn(m, f);
  const by = made(f).filter((c) => promises(c).some((b) => b["metric"] === m.id));
  return by.length && reading && p && past(m, reading.value["value"]) && Number(reading.value["count"] ?? 0) > 1 ? [{ m, reading, p, by }] : [];
});
/** The look back that says why a process slipped: the last one that names it, or else the last one on a change that was to move its measure and names no process. */
const lookOn = (p: Rec, by: readonly Rec[], f: Facts): Rec | undefined => {
  const looks = all(f, Postmortem).filter((r) => r.id.startsWith(LOOK_BACK)), named = looks.filter((r) => r.value["process"] === p.id), open = looks.filter((r) => r.value["process"] === undefined && by.some((c) => c.id === r.value["project"]));
  const last = (rs: readonly Rec[]) => rs.toSorted((a, b) => String(a.value["date"]).localeCompare(String(b.value["date"]))).at(-1);
  return last(named) ?? last(open);
};
const read = (look: Rec): boolean => look.value["status"] === "reviewed" || look.value["status"] === "closed";
const numbered = (id: string) => { const [, name = id, n] = /^(.*)-(\d+)$/.exec(id) ?? []; return { name, n: n === undefined ? 1 : Number(n) }; };
/** The next free id after a process's own: the same name with the next number. */
const nextId = (p: Rec, f: Facts): string => {
  const { name, n } = numbered(p.id), others = all(f, Process).map((r) => numbered(r.id)).filter((x) => x.name === name).map((x) => x.n);
  return `${name}-${Math.max(n, ...others) + 1}`;
};
const takesOver = (r: Rec, f: Facts): boolean => slipped(f).some(({ p }) => numbered(r.id).name === numbered(p.id).name && numbered(r.id).n > numbered(p.id).n);
const stepsOf = (r: Rec): readonly Entry[] => entries(r.value["steps"]);
const SLIPPED = "improvement-slipped-back", IMPROVEMENT = "slipped-back";
const improvementId = (p: Rec, reading: Rec): string => `${IMPROVEMENT}-${p.id}-${String(reading.value["as_of"])}`;

const slipSeen: Guard = { says: `${READINGS} holds a last figure, over more than one run, past the point where somebody must act`, reads: [READINGS, METRICS, PROCESSES, PROJECTS], holds: (f) => slipped(f).length > 0 };
const actAt: Guard = { says: `${METRICS} says how far the figure may slip before it has to be put right`, reads: [METRICS], holds: (f) => all(f, Metric).some((m) => object(m.value["bands"])["breach"] !== undefined) };
const stepsKnown: Guard = { says: `${PROCESSES} holds the process as it is worked now, with its steps`, reads: [PROCESSES], holds: (f) => inUse(f).some((p) => stepsOf(p).length > 0) };

export const program = process(e13_4_4, {
  title: "Sustain improvement",
  activities: {
    "13.4.4.1": activity({
      title: "Monitor improved process performance",
      entry: both(changeMade, worked, measured),
      exit: leftBehind("one new reading says how each improved process does now, and its measure has a starting point and a figure at which a named person steps in", [
        { record: MetricReading, which: (r, f) => (r.value["as_of"] === f.today || r.value["as_of"] === undefined) && (r.value["metric"] === undefined || watched(f).some((w) => w.m.id === r.value["metric"])), fields: ["id", "metric", "as_of", "value", "count", "source", "inputs"] },
        { record: Metric, which: (r, f) => watched(f).some((w) => w.m.id === r.id) && saidWhen(r), fields: ["entity", "baseline", ...WHEN_TO_ACT], unless: "the measure had its starting point already" },
        { record: Request, which: requestsFor(Goal, HOLDS), fields: RAISED, unless: "the measure has a target" },
      ]),
      tasks: {
        "13.4.4.1.N1": task.code.compute({
          title: "Read how each improved process does now", act: create(MetricReading), reads: [Project, Process, Metric],
          compute: (f) => watched(f).map(({ m, p, value }) => {
            const id = `${m.id}-${f.today}`;
            return { id, value: { id, metric: m.id, as_of: f.today, value, count: runs(p), source: "the process records", inputs: [{ route: `${PROCESSES}/${p.id}`, version: versionOf(p.value) }] } };
          }),
        }),
        "13.4.4.1.N2": task.person({
          title: "Say when somebody steps in", act: modify(Metric, ["entity", "baseline", ...WHEN_TO_ACT]), reads: [Project, Process, Metric], mayRead: [MetricReading],
          asks: { id: "whenToAct", text: "At what figure should somebody look closer, and at what figure must somebody act? What would you do differently if it reached that figure? Who acts when it does, and what do they do first?" },
          only: (r, f) => watched(f).some((w) => w.m.id === r.id) && (r.value["baseline"] === undefined || (saidWhen(r) && WHEN_TO_ACT.some((k) => r.value[k] === undefined))),
          fill: WHEN_TO_ACT,
          shows: (r, f) => watched(f).filter((w) => w.m.id === r.id).map((w) => `${String(r.value["name"])} is ${w.value} ${String(r.value["unit"])} now, over ${runs(w.p)} run${runs(w.p) === 1 ? "" : "s"}`).join("; "),
          refuses: (r) => (object(r.value["bands"])["breach"] === undefined ? "it does not say at what figure somebody must act" : null),
          confirm: (r, f) => ({ entity: r.value["entity"] ?? readOn(r, f)?.id, baseline: r.value["baseline"] ?? startingPoint(r, f) }),
        }),
        "13.4.4.1.N3": request({
          title: "Ask for the figure to reach and hold", from: "13.4.4.1", wants: Goal, subject: HOLDS, reads: [Project, Process, Metric], prompt: prompts.figureToHold,
          due: (f) => watched(f).filter(({ m }) => m.value["target"] === undefined).map(({ change, promise, m, value }) => ({
            of: m.id, inputs: { promised: promise, measure: show([m], "name", "unit"), now: value, today: f.today }, basis: [...basisOf(Project, [change]), ...basisOf(Metric, [m])],
          })),
        }),
      },
    }),
    "13.4.4.2": activity({
      title: "Capture and reuse lessons learned from change process",
      entry: both(changeOver, lookStarted),
      exit: leftBehind("the look back holds what everyone in the change had to say and what will be done about it", [
        { record: Postmortem, which: isStarted, fields: ["impact", ...SAID] },
        { record: KnowledgeArticle, which: (r) => r.id.startsWith(PRACTICE), fields: ["id", "title", "issue", "environment", "resolution", "category", "keywords", "status"], unless: "no practice is worth repeating" },
      ], [MetricReading]),
      tasks: {
        "13.4.4.2.N1": task.worker.generate({
          title: "Say who gained or lost by the change", act: modify(Postmortem, ["impact"], { ids: [LOOK_BACK] }), reads: [Postmortem, Project], mayRead: [MetricReading], prompt: prompts.impact, fills: ["impact"],
          each: (f) => started(f).filter((r) => r.value["impact"] === undefined).map((r) => {
            const p = changeOf(r, f)!;
            return { about: r.id, inputs: { change: show([p], "name", "status", "problem", "benefits"), summary: r.value["summary"], figures: show(lastFigures(p, f), "metric", "as_of", "value", "count") }, fixed: { id: r.id } };
          }),
        }),
        "13.4.4.2.N2": task.person({
          title: "Add what everyone in the change has to say", act: modify(Postmortem, SAID, { ids: [LOOK_BACK] }), reads: [Postmortem, Project],
          asks: {
            id: "everyonesLessons",
            text: "Who made this change, who has to work with the result, and were they all asked? How did you gather these lessons: a talk together, one to one, or from the records? What worked that you would do the same way again? What else in the way you worked made the hard parts hard? Name the way of working, not a person. What else should somebody making the next change be told, and what will be done about each lesson, by whom and by when? Add to what is there.",
          },
          only: (r, f) => isStarted(r, f) && SAID.some((k) => r.value[k] === undefined), fill: SAID, confirm: () => ({}), refuses: loses,
          shows: (r, f) => {
            const earlier = all(f, Postmortem).filter((x) => x.id !== r.id && x.id.startsWith(LOOK_BACK)).flatMap((x) => entries(x.value["lessons"]).map(String));
            return `${String(r.value["summary"])}${earlier.length ? ` Earlier changes taught: ${earlier.join("; ")}` : ""}`;
          },
        }),
        "13.4.4.2.N3": leaving(task.worker.generate({
          title: "Write up a practice worth repeating", act: create(KnowledgeArticle, "id", { ids: [PRACTICE] }), reads: [Postmortem, Project], prompt: prompts.practice, fills: ["title", "issue", "environment", "keywords"],
          each: (f) => started(f).map((r) => {
            const p = changeOf(r, f)!, id = `${PRACTICE}-${p.id}-${f.today}`;
            return { about: id, inputs: { change: show([p], "name", "kind", "problem", "method", "issues", "milestones"), learned: show([r], "went_well", "lessons") }, fixed: { id, status: "draft" } };
          }),
        }), ["resolution", "category"]),
        "13.4.4.2.N4": task.person({
          title: "Say how the practice is done", act: create(KnowledgeArticle, "id", { ids: [PRACTICE] }), reads: [Postmortem, Project],
          only: stillToSay([PRACTICE], ["resolution", "category"]), asks: { id: "practiceSteps", text: "Is this practice worth repeating elsewhere? If so, how is it done, step by step, so somebody who was not there could do it, and under which of your subjects would somebody look for it? Say no when it is not." },
          fill: ["resolution", "category"], confirm: {},
        }),
      },
    }),
    "13.4.4.3": activity({
      title: "Take corrective action as necessary",
      entry: both(changeMade, slipSeen, actAt, stepsKnown),
      exit: leftBehind("a plan to put the process right is asked for, and what slipped stands as an improvement to make", [
        { record: ProcessImprovement, which: (r) => r.id.startsWith(IMPROVEMENT), fields: ["id", "title", "process", "problem", "found_on", "seen_in", "metric", "status"] },
        { record: Request, which: requestsFor(CorrectiveAction, SLIPPED), fields: RAISED },
        { record: Process, which: takesOver, fields: ["id", "name", "purpose", "owner", "trigger", "steps", "replaces", "change_note", "status"], unless: "no person has settled why it slipped" },
      ], [Postmortem]),
      tasks: {
        "13.4.4.3.N1": task.worker.generate({
          title: "Put down what slipped back", act: create(ProcessImprovement, "id", { ids: [IMPROVEMENT] }), reads: [MetricReading, Metric, Process, Project], prompt: prompts.whatSlipped, fills: ["problem"],
          each: (f) => slipped(f).filter(({ p, reading }) => !all(f, ProcessImprovement).some((r) => r.id === improvementId(p, reading))).map(({ m, reading, p }) => ({
            about: improvementId(p, reading), inputs: { process: show([p], "name", "purpose"), measure: show([m], "name", "unit", "target", "bands"), figure: show([reading], "as_of", "value", "count", "note") },
            fixed: { id: improvementId(p, reading), title: `${String(p.value["name"])} slipped back`, process: p.id, found_on: f.today, seen_in: basisOf(MetricReading, [reading]), metric: m.id, status: "proposed" },
          })),
        }),
        "13.4.4.3.N2": request({
          title: "Ask for a plan to put it right", from: "13.4.4.3", wants: CorrectiveAction, subject: SLIPPED, reads: [MetricReading, Metric, Process, Project], mayRead: [Postmortem], prompt: prompts.repair,
          due: (f) => slipped(f).map(({ m, reading, p, by }) => {
            const look = lookOn(p, by, f), looks = look ? [look] : [];
            return {
              of: reading.id, basis: [...basisOf(MetricReading, [reading]), ...basisOf(Metric, [m]), ...basisOf(Postmortem, looks), ...basisOf(Process, [p])],
              inputs: { today: f.today, process: show([p], "name", "owner", "steps"), measure: show([m], "name", "unit", "target", "bands", "response"), figure: show([reading], "as_of", "value", "count"), look_back: looks.map((r) => ({ causes: r.value["contributing_causes"], read_by_a_person: read(r) })) },
            };
          }),
        }),
        "13.4.4.3.N3": task.worker.generate({
          title: "Draft the process with the step that let it slip changed", act: create(Process), reads: [MetricReading, Metric, Process, Project], mayRead: [Postmortem], prompt: prompts.changedStep, fills: ["steps", "change_note"],
          each: (f) => slipped(f).flatMap(({ m, reading, p, by }) => {
            const look = lookOn(p, by, f), waiting = all(f, Process).some((r) => r.value["replaces"] === p.id && r.value["status"] === "draft");
            if (!look || !read(look) || waiting) return [];
            const id = nextId(p, f);
            return [{
              about: id, inputs: { steps: p.value["steps"], causes: look.value["contributing_causes"], measure: show([m], "name", "unit", "target", "bands"), figure: show([reading], "as_of", "value", "count") },
              fixed: { id, name: p.value["name"], purpose: p.value["purpose"], owner: p.value["owner"], trigger: p.value["trigger"], replaces: p.id, status: "draft" },
            }];
          }),
          refuse: (r, f) => {
            const old = all(f, Process).find((p) => p.id === r.value["replaces"]), was = old ? stepsOf(old) : [], now = stepsOf(r);
            if (now.length !== was.length || now.some((s, n) => s["id"] !== was[n]?.["id"])) return "it does not hold the same steps in the same order";
            const differ = now.filter((s, n) => [...new Set([...Object.keys(s), ...Object.keys(was[n]!)])].some((k) => JSON.stringify(s[k]) !== JSON.stringify(was[n]![k]))).length;
            return differ === 1 ? null : `${differ} steps differ, and only the one that let it slip may`;
          },
        }),
      },
    }),
  },
  // Another way to work a figure out, another figure to act at, a corrected figure or cause, and steps somebody edited each call for a new proposal.
  triggers: [
    { kind: "request" }, changed(Metric, ["measurement_function", "bands"]), changed(MetricReading, ["value", "count"]), changed(Process, ["steps"]),
    changed(Postmortem, ["contributing_causes", "lessons"]),
  ],
});
