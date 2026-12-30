// capabilities 13.1.4 "Manage process performance". packages/naive/importers/generate-programs.ts wrote its skeleton
// from the element tree (B15, EE-340); its guards, checks, tasks and prompts are written here by pull request.
//
// 13.1.4.1 does what ./writes.ts says of it. 13.1.4.2 and 13.1.4.3 are not written yet.

import { e13_1_4 } from "./element.ts";
import { placeOf } from "../../../../engine/program/acts.ts";
import { activity, both, changed, process, task, unchecked, unwritten, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Skill } from "../../../../records/types/skill.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../records/types/training-record.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestInTheirWords, requestsFor } from "../../activity-parts.ts";

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  stepsToTeach: {
    id: "stepsToTeach",
    text: "Ask for the training this process needs. You are given its steps with the role that does each one, and the skills those roles need at a level nobody has yet. Say which steps cannot be done alone yet, who is still learning, and the level that is needed. Then propose one way to teach it: how, from which day to which day, counted from today, and how many hours. Say what it costs only when it costs nothing or a record says so, and otherwise ask for the cost. Under figures is what has been counted lately. If one of them is about this process, name it and ask for it to be read again after the training. If none is, or no_figure says why there is none, say that no figure is given and why, and ask for the step to be watched once before the training and once after. Name nobody who is not in the records.",
  },
} as const;

const PROCESSES = placeOf(Process), SKILLS = placeOf(Skill);
type Step = { readonly do?: string; readonly by?: string };
type Level = { readonly role?: string; readonly level?: number };
const listed = <T>(r: Rec, field: string): readonly T[] => (Array.isArray(r.value[field]) ? r.value[field] as readonly T[] : []);
const show = (rs: readonly Rec[], ...fields: readonly string[]) => rs.map((r) => Object.fromEntries(fields.flatMap((k) => (r.value[k] === undefined ? [] : [[k, r.value[k]]]))));

/** The processes in use whose steps are written down. */
const withSteps = (f: Facts): readonly Rec[] => all(f, Process).filter((p) => p.value["status"] === "active" && listed(p, "steps").length > 0);
/** Whether a role that does a step of the process needs the skill at a level nobody has. With no level named, any level will do. */
const isLacking = (skill: Rec, p: Rec): boolean => {
  const best = Math.max(0, ...listed<Level>(skill, "held_by").map((h) => h.level ?? 1)), roles = listed<Step>(p, "steps").map((s) => s.by);
  return skill.value["status"] !== "retired" && listed<Level>(skill, "needed_by").some((n) => roles.includes(n.role) && (n.level ?? 1) > best);
};
/** Each process with the skills its steps need and nobody has at the level needed. */
const toTeach = (f: Facts): readonly { readonly process: Rec; readonly skills: readonly Rec[] }[] =>
  withSteps(f).map((p) => ({ process: p, skills: all(f, Skill).filter((s) => isLacking(s, p)) })).filter((x) => x.skills.length > 0);

/** The latest reading of each measure. */
const latest = (f: Facts): readonly Rec[] => all(f, MetricReading).filter((r, _n, rs) => !rs.some((o) => o.value["metric"] === r.value["metric"] && String(o.value["as_of"]) > String(r.value["as_of"])));
/** The latest readings that rest on more than one case. */
const figures = (f: Facts): readonly Rec[] => latest(f).filter((r) => r.value["count"] !== 1);

const stepsKnown: Guard = { says: `${PROCESSES} holds an active process whose steps are written down`, reads: [PROCESSES], holds: (f) => withSteps(f).length > 0 };
const somethingToTeach: Guard = { says: `${SKILLS} holds a skill that a step needs at a level nobody has yet`, reads: [PROCESSES, SKILLS], holds: (f) => toTeach(f).length > 0 };
/** What the request for a training plan, and the one for a training record, are about. One of each is raised for a process. */
const TEACH = "steps-nobody-can-do-alone", TAUGHT = "steps-now-done-alone";

export const program = process(e13_1_4, {
  title: "Manage process performance",
  activities: {
    "13.1.4.1": activity({
      title: "Provide process training",
      entry: both(stepsKnown, somethingToTeach),
      exit: leftBehind("the training a process needs is asked for, and so is a line for each person who did it", [
        { record: Request, which: requestsFor(TrainingPlan, TEACH), fields: RAISED },
        { record: Request, which: requestsFor(TrainingRecord, TAUGHT), fields: RAISED, unless: "nobody has done the training yet" },
      ], [MetricReading]),
      tasks: {
        "13.1.4.1.N1": request({
          title: "Ask for the training a process needs", from: "13.1.4.1", wants: TrainingPlan, subject: TEACH, reads: [Process, Skill], mayRead: [MetricReading], prompt: prompts.stepsToTeach,
          due: (f) => toTeach(f).map((x) => ({
            of: x.process.id,
            inputs: {
              today: f.today, process: show([x.process], "name", "owner", "steps")[0], skills: show(x.skills, "name", "held_by", "needed_by"), figures: show(figures(f), "metric", "as_of", "value", "unit", "count"),
              ...(figures(f).length ? {} : { no_figure: latest(f).length ? "nothing but single cases has been counted" : "nothing has been counted yet" }),
            },
            basis: [...basisOf(Process, [x.process]), ...basisOf(Skill, x.skills), ...basisOf(MetricReading, figures(f))],
          })),
        }),
        ...Object.fromEntries(requestInTheirWords({
          title: "Prepare the ask for a line on each person taught", from: "13.1.4.1", wants: TrainingRecord, subject: TAUGHT, reads: [Process, Skill],
          question: { id: "taught", text: "Who has done the training, on what day did they finish, and can they do the step alone now? Say no when nobody has done it yet." },
          due: (f) => toTeach(f).map((x) => ({ of: x.process.id, basis: [...basisOf(Process, [x.process]), ...basisOf(Skill, x.skills)] })),
        }).map((t, n) => [`13.1.4.1.N${2 + n}`, t])),
      },
    }),
    "13.1.4.2": activity({
      title: "Support process execution",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.1.4.3": activity({
      title: "Measure and report process performance",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "13.1.4.3.1": task.hole("Identify additional metrics as required", "not written yet"),
      },
    }),
  },
  triggers: [{ kind: "schedule", every: "weekly" }, { kind: "request" }, changed(Process, ["steps"]), changed(Skill, ["held_by", "needed_by"])],
  writes: [Process, DecisionRecord, Handoff],
});
