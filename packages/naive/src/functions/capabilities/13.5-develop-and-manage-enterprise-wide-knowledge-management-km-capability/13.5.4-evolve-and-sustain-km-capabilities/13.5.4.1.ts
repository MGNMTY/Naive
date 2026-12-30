// 13.5.4.1 "Enhance/Modify existing KM approaches", as ./writes.ts says it: when the way of keeping knowledge was judged to fall
// short, a person chooses what to change, and the change has a cause, an owner, a measure, a day it is judged and its first steps.

import { create } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, both, task, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { PerformanceAssessment } from "../../../../records/types/performance-assessment.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { ProcessImprovement } from "../../../../records/types/process-improvement.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ProjectStep } from "../../../../records/types/project-step.record.ts";
import { all, basisOf, leftBehind, stillToSay } from "../../activity-parts.ts";
import { carries, found, last, lastReading, restsOnEnough, show, some, text, usedIsMeasured, usedMeasure, wayInUse, wayOf, WAY_JUDGED } from "../kept-knowledge.ts";

const NOTHING = "Change nothing";
export const prompts = {
  whatToChange: {
    id: "whatToChange",
    text: `The way this business keeps what it knows was judged to fall short. You are given that judgement, the steps people follow and how the runs went. List the changes to these steps that would answer what falls short. Give at least two, each in one plain sentence that says what people would do differently, and none that needs people or tools the records do not show. The last option is always, in these very words, "${NOTHING}". Do not say which is best, because a person chooses.`,
  },
  theChange: {
    id: "theChange",
    text: "A person chose a change to how knowledge is kept. In title, name the improvement in a few words. In problem, say what is not good enough today and what it costs, with the figures you are given. When the reading is marked as resting on too little, do not use its figure. In change, say which steps are different and what each of them becomes, following the choice and nothing beyond it. Do not say why the work goes wrong, because a person says that.",
  },
  firstSteps: {
    id: "firstSteps",
    text: "A change to how knowledge is kept was chosen, and a project carries it. Write the one piece of work you are asked for, as something a person can start. When it is the try-out, say on which few real questions the change is tried and what is looked at. When it is the taking up, say which written steps are changed and that everyone who follows them is told. Name no person and no day.",
  },
} as const;

/** The last judgement of the way of keeping knowledge, when it says the way falls short. */
const fallsShort = (f: Facts): Rec | undefined => {
  const judged = last(all(f, PerformanceAssessment).filter((r) => r.id.startsWith(WAY_JUDGED)), "assessed_on");
  return ["partly-met", "not-met"].includes(text(judged, "judgement")) ? judged : undefined;
};
const DECIDED = "change-to-how-knowledge-is-kept-", CHANGE = "change-how-knowledge-is-kept-";
/** The last choice, unless it was to change nothing, and the id of the change that follows from it: the same day stands in both. */
const choice = (f: Facts): Rec | undefined => { const d = all(f, DecisionRecord).filter((r) => r.id.startsWith(DECIDED) && r.value["status"] === "decided").toSorted((a, b) => a.id.localeCompare(b.id)).at(-1); return d?.value["answer"] === NOTHING ? undefined : d; };
const changeId = (d: Rec): string => `${CHANGE}${d.id.slice(DECIDED.length)}`;
const reading = (f: Facts): Rec | undefined => { const m = usedMeasure(f); return m && lastReading(f, m.id); };
const shownReading = (f: Facts) => some(reading(f)).map((r) => ({ value: r.value["value"], count: r.value["count"], as_of: r.value["as_of"], rests_on_too_little: !restsOnEnough(r) }));
const change = (f: Facts): Rec | undefined => { const d = choice(f); return d && all(f, ProcessImprovement).find((r) => r.id === changeId(d)); };

const NEEDS = [PerformanceAssessment, Process, Metric] as const;
const STEP_FIELDS = ["id", "status", "project", "what", "by", "due"] as const;
const NO_STEPS = "nothing is changed, or no project carries the change";

export const a13_5_4_1 = activity({
  title: "Enhance/Modify existing KM approaches",
  entry: both(found(PerformanceAssessment, "a judgement that the way of keeping knowledge falls short", fallsShort), wayInUse, usedIsMeasured),
  exit: leftBehind("a person chose what changes in how knowledge is kept, and the change has an owner and a day it is judged", [
    { record: DecisionRecord, which: (r) => r.id.startsWith(DECIDED), fields: ["id", "question", "options", "answer", "reasons", "decided_by", "decided_at", "status"] },
    {
      record: ProcessImprovement, which: (r) => r.id.startsWith(CHANGE), fields: ["id", "status", "title", "process", "problem", "found_on", "seen_in", "cause", "change", "owner", "decision", "metric", "judge_on"],
      unless: "the choice was to change nothing", wrong: (r, f) => (carries(f) && r.value["project"] === undefined ? "has no project, and one carries work on knowledge" : null),
    },
    { record: ProjectStep, which: (r) => r.id.startsWith(CHANGE) && !r.id.endsWith("-take-up"), fields: STEP_FIELDS, unless: NO_STEPS },
    { record: ProjectStep, which: (r) => r.id.startsWith(CHANGE) && r.id.endsWith("-take-up"), fields: [...STEP_FIELDS, "after"], unless: NO_STEPS },
  ], [MetricReading, Project]),
  tasks: {
    "13.5.4.1.N1": leaving(task.worker.generate({
      title: "List what could change in how knowledge is kept", act: create(DecisionRecord, "id", { ids: [DECIDED] }), reads: [PerformanceAssessment, Process], prompt: prompts.whatToChange, fills: ["options"],
      refuse: (d) => (Array.isArray(d.value["options"]) && d.value["options"].at(-1) === NOTHING ? null : `the last option is not "${NOTHING}"`),
      each: (f) => { const id = `${DECIDED}${f.today}`; return [{ about: id, inputs: { judgement: show(some(fallsShort(f)), "judgement", "against", "summary"), process: show(some(wayOf(f)), "name", "steps", "measures") }, fixed: { id, question: "What do we change in how we keep knowledge?", status: "open" } }]; },
    }), ["answer", "reasons", "decided_by"]),
    "13.5.4.1.N2": task.person({
      title: "Choose what to change", act: create(DecisionRecord, "id", { ids: [DECIDED] }), reads: [PerformanceAssessment, Process],
      only: stillToSay([DECIDED], ["answer", "reasons", "decided_by"]), asks: { id: "whatChanges", text: `Which of these do you change in how you keep knowledge, why this one, and who made this decision? Answer "${NOTHING}" to leave it as it is.` },
      fill: ["answer", "reasons", "decided_by"], confirm: (_r, f) => ({ status: "decided", decided_at: f.today }),
    }),
    "13.5.4.1.N3": leaving(task.worker.generate({
      title: "Write down the change", act: create(ProcessImprovement, "id", { ids: [CHANGE] }), reads: [DecisionRecord, ...NEEDS], mayRead: [MetricReading, Project], prompt: prompts.theChange, fills: ["title", "problem", "change"],
      each: (f) => {
        const d = choice(f), judged = fallsShort(f), way = wayOf(f), m = usedMeasure(f), r = reading(f), p = carries(f);
        if (!d || !judged || !way || !m) return [];
        const id = changeId(d);
        return [{ about: id, inputs: { choice: show([d], "answer", "reasons"), judgement: show([judged], "judgement", "summary"), process: show([way], "name", "steps", "measures"), answers_used_again: shownReading(f) }, fixed: {
          id, status: "proposed", process: way.id, found_on: judged.value["assessed_on"], seen_in: [...basisOf(PerformanceAssessment, [judged]), ...basisOf(MetricReading, some(r).filter(restsOnEnough))], decision: d.id, metric: m.id, ...(p ? { project: p.id } : {}),
        } }];
      },
    }), ["cause", "owner", "judge_on"]),
    "13.5.4.1.N4": task.person({
      title: "Say why it goes wrong, who answers for the change and when it is judged", act: create(ProcessImprovement, "id", { ids: [CHANGE] }), reads: [DecisionRecord, ...NEEDS], mayRead: [MetricReading, Project],
      only: stillToSay([CHANGE], ["cause", "owner", "judge_on"]), asks: { id: "whyWhoWhen", text: "Why does the work go wrong here, as far as you have seen? Say what in the work causes it and not who. Which one person answers for this change, and on what day do you look whether it worked?" }, fill: ["cause", "owner", "judge_on"], confirm: {},
      refuses: (r, f) => (text(r, "judge_on") > f.today ? null : "the day it is judged has to be still to come"),
    }),
    "13.5.4.1.N5": leaving(task.worker.generate({
      title: "Write the first steps of the change", act: create(ProjectStep, "id", { ids: [CHANGE] }), reads: [DecisionRecord, Process, ProcessImprovement], mayRead: [Project], prompt: prompts.firstSteps, fills: ["what"],
      each: (f) => {
        const c = change(f), p = carries(f);
        if (!c || !p) return [];
        const inputs = { change: show([c], "title", "problem", "change"), process: show(some(wayOf(f)), "name", "steps") }, fixed = { status: "proposed", project: p.id };
        const first = `${c.id}-try`, then = `${c.id}-take-up`;
        return [
          { about: first, inputs: { ...inputs, piece_of_work: "the try-out" }, fixed: { id: first, ...fixed } },
          { about: then, inputs: { ...inputs, piece_of_work: "the taking up" }, fixed: { id: then, ...fixed, after: [first] } },
        ];
      },
    }), ["by", "due"]),
    "13.5.4.1.N6": task.person({
      title: "Say who does each step and by when", act: create(ProjectStep, "id", { ids: [CHANGE] }), reads: [DecisionRecord, Process, ProcessImprovement], mayRead: [Project],
      only: stillToSay([CHANGE], ["by", "due"]), asks: { id: "whoByWhen", text: "Who does each of these steps, and by what day?" }, fill: ["by", "due"], confirm: {},
    }),
  },
});
