// 13.7.3.8 "Develop performance improvement plan": a person answers the question 13.7.3.6 opened about each miss, and says
// what will be done, which is asked of the function that keeps corrective actions.

import { modify, placeOf } from "../../../../engine/program/acts.ts";
import { activity, both, task, type Facts, type Guard } from "../../../../engine/program/program.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { all, basisOf, leftBehind, RAISED, requestInTheirWords, requestsFor } from "../../activity-parts.ts";
import { lastReading, MISSED, misses, NONE, show, steered, unfinished } from "./parts.ts";

export const prompts = {
  waysToClose: {
    id: "waysToClose",
    text: "A measure missed its target. In options, list each way to close the gap, one in each plain sentence, with what it goes after. Start from what stood in the way, given in reasons, and from what is known to move the figure, given in drivers. When a fix is under way, one option is to carry on with it and do nothing else. When a fix was given up, say so in the option that would take it up again, so that nobody chooses it by accident. One option is to wait and look at the next figure. When fixes says none on record, say in that option that nothing is under way. Never list changing the target. Do not say which option is best, because a person chooses.",
  },
} as const;

const PLAN = "close-the-gap";
/** The misses somebody has asked about, each with the question, by where the question stands. */
const questions = (f: Facts, status: string) => misses(f).flatMap((miss) => all(f, DecisionRecord).filter((r) => r.id === miss.id && r.value["status"] === status).map((question) => ({ ...miss, question })));

const aQuestion: Guard = { says: `${placeOf(DecisionRecord)} holds an open question about a measure in use that missed its target`, reads: [placeOf(DecisionRecord), placeOf(Metric), placeOf(MetricReading)], holds: (f) => questions(f, "open").length > 0 };
const aTarget: Guard = { says: `${placeOf(Metric)} holds an active measure with a target somebody has agreed to`, reads: [placeOf(Metric)], holds: (f) => steered(f).length > 0 };
const aResult: Guard = { says: `${placeOf(MetricReading)} holds a real reading of such a measure, and not a forecast`, reads: [placeOf(Metric), placeOf(MetricReading)], holds: (f) => steered(f).some((m) => lastReading(f, m) !== undefined) };

const [plan, theirPlan] = requestInTheirWords({
  title: "Prepare the ask for the steps", from: "13.7.3.8", wants: CorrectiveAction, subject: PLAN, reads: [DecisionRecord, Metric, MetricReading],
  question: { id: "steps", text: "What will be done, in what order? Who does each step and by what day? When is all of it done? Say no when you chose to wait or to go on as before." },
  due: (f) => questions(f, "decided").map(({ question, metric }) => ({ of: question.id, basis: [...basisOf(DecisionRecord, [question]), ...basisOf(Metric, [metric])] })),
});

export const planImprovement = activity({
  title: "Develop performance improvement plan",
  entry: both(aTarget, aResult, aQuestion),
  exit: leftBehind("a person has chosen how each gap is closed, and the steps are asked for when there is something to do", [
    { record: DecisionRecord, which: (r, f) => misses(f).some((m) => m.id === r.id), fields: ["options", "answer", "reasons", "outcomes", "decided_by", "decided_at", "status"], wrong: (r) => (r.value["status"] === "open" ? "is not answered yet, by its status" : null) },
    { record: Request, which: requestsFor(CorrectiveAction, PLAN), fields: RAISED, unless: "the person chose to wait" },
  ], [CorrectiveAction]),
  tasks: {
    "13.7.3.8.N1": task.worker.generate({
      title: "List the ways to close each gap", act: modify(DecisionRecord, ["options"], { ids: [MISSED] }), reads: [DecisionRecord, Metric, MetricReading], mayRead: [CorrectiveAction], prompt: prompts.waysToClose, fills: ["options"],
      each: (f) => questions(f, "open").map(({ question, metric }) => ({ about: question.id, inputs: {
        miss: show([question], "question", "reasons", "note"), measure: show([metric], "name", "target", "unit", "drivers", "decision_criteria"),
        fixes: all(f, CorrectiveAction).length ? { under_way: show(unfinished(f), "title", "status"), given_up: show(all(f, CorrectiveAction).filter((r) => r.value["status"] === "cancelled"), "title", "status") } : NONE,
      }, fixed: { id: question.id } })),
    }),
    "13.7.3.8.N2": task.person({
      title: "Choose how the gap is closed", act: modify(DecisionRecord, ["answer", "reasons", "outcomes", "decided_by", "decided_at", "status"], { ids: [MISSED] }), reads: [DecisionRecord, Metric, MetricReading],
      asks: { id: "first-way", text: "Which way will you try first? Why this way before the others? What should be different because of it, by what day should that show, and what will you look at to know? Who made this decision?" },
      fill: ["answer", "reasons", "outcomes", "decided_by"], only: (r, f) => questions(f, "open").some((q) => q.id === r.id),
      // What stood in the way is in the reasons already, and stays there when the person gives only why they chose.
      confirm: (r, f) => {
        const was = (all(f, DecisionRecord).find((x) => x.id === r.id)?.value["reasons"] ?? []) as readonly { readonly claim: string }[], given = (r.value["reasons"] ?? []) as readonly { readonly claim: string }[];
        return { status: "decided", decided_at: f.today, reasons: [...was.filter((x) => !given.some((y) => y.claim === x.claim)), ...given] };
      },
    }),
    "13.7.3.8.N3": plan,
    "13.7.3.8.N4": theirPlan,
  },
});
