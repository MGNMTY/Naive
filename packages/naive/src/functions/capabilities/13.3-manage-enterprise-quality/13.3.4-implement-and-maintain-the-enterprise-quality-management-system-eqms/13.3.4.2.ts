// 13.3.4.2 "Plan and deploy the EQMS scope, targets, and goals", as ./writes.ts says.

import { planAndDeployEqmsScopeRule } from "./13.3.4.2-plan-and-deploy-the-eqms-scope-targets-and-goals/processes-with-checks.ts";
import { create, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, asWhen, task, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { all, basisOf, leftBehind, RAISED, requestInTheirWords, requestsFor } from "../../activity-parts.ts";
import { counted, goals, inUse, lastMonth, listOf, newest, show } from "./parts.ts";

export const prompts = {
  whatThePartDoes: {
    id: "whatThePartDoes",
    text: "The business is about to add one more part to how it looks after quality, such as checking that agreed rules are kept. A person names the part. Say in one plain sentence what that part must do for the goals you are given. Name no part yourself.",
  },
  whatTheProjectBrings: {
    id: "whatTheProjectBrings",
    text: "The business may set up a piece of work to reach its goals on quality. Say in one plain sentence what the business gets from it, using only the goals you are given. Give no dates, costs or names, because a person says those.",
  },
  qualityMeasure: {
    id: "qualityMeasure",
    text: "Define a measure from the goal and the measure of it that you are given. Write its name in a few words, the question a reading of it answers, and the one thing about the work that is counted. When the measure you are given has no unit, write the unit its target is in. Say nothing about how it is counted, how often or by whom, because a person says that.",
  },
} as const;

const PART = "part-of-quality-work-", WORK = "get-quality-work-going", QUALITY = "quality-of-our-work";
/** One measure a goal names. */
type Measure = { readonly id: string; readonly statement: string; readonly unit?: string };
const measures = (f: Facts): readonly { readonly goal: Rec; readonly measure: Measure }[] => goals(f).flatMap((goal) => listOf<Measure>(goal, "measures").map((measure) => ({ goal, measure })));
const readingId = (measure: string, f: Facts): string => `${measure}-${lastMonth(f.today).last}`;
/** Whether a reading is the first one this activity takes: its id says so, and no other counted reading is of the same measure. */
const isFirst = (r: Rec, f: Facts): boolean => measures(f).some(({ measure }) => r.id === readingId(measure.id, f) && !counted(f).some((x) => x.id !== r.id && x.value["metric"] === measure.id));
/** A part this activity prepared that nobody works by yet. */
const prepared = (r: Rec): boolean => r.id.startsWith(PART) && (r.value["status"] ?? "draft") === "draft";
const says = (field: string) => (r: Rec): boolean => listOf(r, field).length > 0;

export const planTheQualityGoals = activity({
  title: "Plan and deploy the EQMS scope, targets, and goals",
  entry: {
    says: `${placeOf(Goal)} holds a goal that stands, and ${placeOf(Process)} holds a process that is active, each naming the functions it runs through`, reads: [placeOf(Goal), placeOf(Process)],
    holds: (f) => goals(f).length > 0 && inUse(f).length > 0 && inUse(f).every(says("functions")),
  },
  exit: leftBehind("the quality goals are asked of strategy, and each has a measure and a first figure", [
    { record: Request, which: requestsFor(Goal, QUALITY), fields: RAISED },
    { record: Process, which: prepared, fields: ["id", "name", "purpose", "functions", "trigger", "owner", "status"], unless: "no part of looking after quality is missing" },
    { record: Project, which: (r) => r.id === WORK, fields: ["id", "name", "purpose", "sponsor", "deliverables", "milestones", "ends", "budget", "serves", "status"], unless: "the goals can be reached within daily work" },
    { record: Metric, which: (r, f) => measures(f).some((m) => m.measure.id === r.id), fields: ["id", "name", "information_need", "kind", "attribute", "unit", "measurement_function", "frequency", "decision_criteria", "goal", "owner"], unless: "each measure has a figure already" },
    { record: MetricReading, which: isFirst, fields: ["id", "metric", "as_of", "value", "count", "source", "note"], unless: "each measure was counted already" },
  ]),
  when: [asWhen(planAndDeployEqmsScopeRule)],
  tasks: {
    "13.3.4.2.N1": leaving(task.worker.generate({
      title: "Prepare a part of looking after quality that is missing", act: create(Process, "id", { ids: [PART] }), reads: [Goal, Process], prompt: prompts.whatThePartDoes, fills: ["purpose"],
      each: (f) => { const id = `${PART}${f.today}`; return [{
        about: id, inputs: { goals: show(goals(f), "statement") }, fixed: { id, functions: [...new Set(inUse(f).flatMap((r) => listOf<string>(r, "functions")))], status: "draft" },
      }]; },
    }), ["name", "trigger", "owner"]),
    "13.3.4.2.N2": task.person({
      title: "Name the part that is missing", act: create(Process, "id", { ids: [PART] }), reads: [Goal, Process], only: prepared,
      asks: { id: "part", text: "Beside looking for trouble early and putting mistakes right, what else do you need to do about quality, such as checking that the rules are kept? What should set it off in a normal week, and who runs it? Say no when nothing is missing." },
      fill: ["name", "trigger", "owner"], confirm: {},
    }),
    ...Object.fromEntries(requestInTheirWords({
      title: "Prepare the ask for the quality goals", from: "13.3.4.2", wants: Goal, subject: QUALITY, reads: [Goal], mayRead: [MetricReading],
      question: { id: "goals", text: "What should be better about your work, how good is it today, how good must it get and by what day? Who answers for it?" },
      due: (f) => [{ basis: [...basisOf(Goal, goals(f)), ...basisOf(MetricReading, newest(f, 1))] }],
    }).map((t, n) => [`13.3.4.2.N${3 + n}`, t])),
    "13.3.4.2.N5": leaving(task.worker.generate({
      title: "Prepare the project that gets quality work going", act: create(Project, "id", { ids: [WORK] }), reads: [Goal], prompt: prompts.whatTheProjectBrings, fills: ["purpose"],
      each: (f) => [{ about: WORK, inputs: { goals: show(goals(f), "statement") }, fixed: { id: WORK, name: "Get quality work going", serves: goals(f).map((r) => r.id), status: "proposed" } }],
    }), ["sponsor", "deliverables", "milestones", "ends", "budget"]),
    "13.3.4.2.N6": task.person({
      title: "Say whether the goals need a project", act: create(Project, "id", { ids: [WORK] }), reads: [Goal], only: (r) => r.id === WORK && r.value["status"] === "proposed",
      asks: { id: "project", text: "Does reaching the goals on quality take more than you can do within daily work? If so, who answers for whether it pays off, what will exist when it is done, which two or three days show whether it is on course, by what day should it be finished, and how much money may it cost, even if that is nothing? Say no when daily work is enough." },
      fill: ["sponsor", "deliverables", "milestones", "ends", "budget"], confirm: {},
    }),
    "13.3.4.2.N7": leaving(task.worker.generate({
      // The id is the one the goal gave its measure, because every reading names the measure by it. So it has no beginning of its own.
      title: "Define the measure of each goal that has no figure yet", act: create(Metric), reads: [Goal], mayRead: [MetricReading], prompt: prompts.qualityMeasure, fills: ["name", "information_need", "attribute", "unit"],
      each: (f) => measures(f).filter(({ measure }) => !all(f, MetricReading).some((r) => r.value["metric"] === measure.id)).map(({ goal, measure }) => ({
        about: measure.id, inputs: { goal: goal.value["statement"], measure }, fixed: { id: measure.id, kind: "derived", goal: goal.id, ...(measure.unit === undefined ? {} : { unit: measure.unit }) },
      })),
    }), ["measurement_function", "frequency", "decision_criteria", "owner"]),
    "13.3.4.2.N8": task.person({
      title: "Say how each measure is counted", act: create(Metric), reads: [Goal], mayRead: [MetricReading],
      only: (r, f) => measures(f).some((m) => m.measure.id === r.id && m.goal.id === r.value["goal"]),
      asks: { id: "measure", text: "What do you count, and out of how many? How often should it be read, and who reads it? At what figure would you stop and do something?" },
      fill: ["measurement_function", "frequency", "decision_criteria", "owner"], confirm: {},
    }),
    "13.3.4.2.N9": leaving(task.code.compute({
      title: "Prepare the first figure of each measure", act: create(MetricReading), reads: [Goal], mayRead: [MetricReading],
      compute: (f) => measures(f).filter(({ measure }) => !counted(f).some((r) => r.value["metric"] === measure.id)).map(({ measure }) => {
        const id = readingId(measure.id, f);
        return { id, value: { id, metric: measure.id, as_of: lastMonth(f.today).last, note: "The first figure, taken before anything was changed" } };
      }),
    }), ["value", "count", "source"]),
    "13.3.4.2.N10": task.person({
      title: "Count the first figure", act: create(MetricReading), reads: [Goal], mayRead: [MetricReading], only: isFirst,
      asks: { id: "first", text: "What was this figure last month? How many did you count, and where did you count it from? Count it from what you have, and do not guess." },
      fill: ["value", "count", "source"], confirm: {},
    }),
  },
});
