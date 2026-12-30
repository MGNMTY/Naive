// 13.9.3.1 "Manage EHS costs and benefits": what each piece of safety or environment work cost and saved, and whether it goes on.
// It does what ./writes.ts says of it.

import { create, modify, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, task, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { all, basisOf, CONTENT_WORK, leftBehind, RAISED, request, requestsFor } from "../../activity-parts.ts";
import { duties, lastYear, PORTFOLIO, show } from "../ehs-parts.ts";

/** The prompts this activity sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  moneySaved: { id: "moneySaved", text: "Name the measure of the money this piece of work saves, in a few words that hold the name of the work." },
  benefitsKept: {
    id: "benefitsKept",
    text: "Give the benefits of this piece of work as a list. Repeat every benefit it names already, word for word and with every field as it is. Then add one more for what the work saves in money: say in a few words what costs less because of it, name the measure you are given as its metric, and say that it is for the business. Give the new one no target, because nobody has set one.",
  },
  keepChangeStop: {
    id: "keepChangeStop",
    text: "Write the question a person answers about this piece of work, and the choices. The choices are to keep it as it is, to change it or to stop it. When a duty on record requires this work, leave stopping out of the question and out of the choices, and name the duty in the question. When no duty is on record, or the ones there are do not apply or do not require this work, offer all three and say that in the question. Do not say which is best.",
  },
  budgetLine: {
    id: "budgetLine",
    text: "Ask for one budget line for this piece of work: its name, the amount it planned and the months of this year the amount is spread over. Say what the business has left over each month to pay for it. That figure is given in the smallest unit of its currency, such as cents, so turn it into whole units. When it is in another currency than the work, say so and do not compare the two. When no such figure is on record, say that.",
  },
} as const;

const PROJECTS = placeOf(Project);
type Money = { readonly value?: unknown; readonly currency?: unknown; readonly source?: unknown };
const money = (r: Rec, field: string): Money => { const v = r.value[field]; return typeof v === "object" && v !== null ? v : {}; };
const spent = (r: Rec): boolean => Number(money(r, "cost_to_date").value ?? 0) > 0;
/** The pieces of safety or environment work that are under way or done, and that have cost something. */
const work = (f: Facts): readonly Rec[] => all(f, Project).filter((r) => r.value["portfolio"] === PORTFOLIO && r.value["status"] !== "proposed" && r.value["status"] !== "cancelled" && spent(r));
const costSomething: Guard = { says: `${PROJECTS} holds a piece of safety or environment work, in the portfolio ${PORTFOLIO}, that money was spent on`, reads: [PROJECTS], holds: (f) => work(f).length > 0 };

const SAVED = "saved-by-", WORTH = "is-it-worth-it-", LINE = "safety-or-environment-work";
const measureOf = (p: Rec): string => `${SAVED}${p.id}`;
const readingOf = (p: Rec, f: Facts): string => `${measureOf(p)}-${lastYear(f).last}`;
type Benefit = { readonly metric?: unknown };
const benefits = (v: Rec["value"]): readonly Benefit[] => (Array.isArray(v["benefits"]) ? v["benefits"] as readonly Benefit[] : []);
const namesIt = (p: Rec): boolean => benefits(p.value).some((b) => b.metric === measureOf(p));
/** The work that does not name its measure yet. The content project belongs to 13.6.1, which writes its benefits. */
const unnamed = (f: Facts): readonly Rec[] => work(f).filter((p) => !p.id.startsWith(CONTENT_WORK) && !namesIt(p));
/** The work whose budget says no budget record it is paid from. */
const unfunded = (f: Facts): readonly Rec[] => work(f).filter((p) => p.value["status"] === "active" && money(p, "budget").source === undefined);

type Cost = { readonly name?: unknown; readonly value?: unknown; readonly unit?: unknown };
const costs = (r: Rec): readonly Cost[] => (Array.isArray(r.value["components"]) ? r.value["components"] as readonly Cost[] : []);
const total = (r: Rec, when: "before" | "now"): number => costs(r).filter((c) => String(c.name).trim().toLowerCase().endsWith(when)).reduce((sum, c) => sum + Number(c.value), 0);
/** To the cent, so that adding up leaves no stray digits. */
const saved = (r: Rec): number => Math.round((total(r, "before") - total(r, "now")) * 100) / 100;
/** Why the costs a person gave cannot be set against each other. */
const cannotCompare = (r: Rec, f: Facts): string | null => {
  const currency = money(all(f, Project).find((p) => p.id === r.value["entity"]) ?? r, "cost_to_date").currency;
  if (costs(r).some((c) => !/(before|now)$/i.test(String(c.name).trim()))) return "the name of each cost has to end with before or now, so the two can be told apart";
  if (costs(r).some((c) => c.unit !== undefined && c.unit !== currency)) return `each cost has to be in ${String(currency)}, as the work is`;
  return null;
};
/** What a person reads before they decide: what the work cost, and what it saved last year. */
const costAndSaving = (r: Rec, f: Facts): string => {
  const p = work(f).find((x) => r.id === worthOf(x, f)), cost = p && money(p, "cost_to_date"), reading = p && all(f, MetricReading).find((x) => x.id === readingOf(p, f));
  return !cost ? "what it cost is not on record" : `it has cost ${String(cost.value)} ${String(cost.currency)} so far, and ${reading ? `it saved ${String(reading.value["value"])} ${String(cost.currency)} in ${lastYear(f).year}` : "what it saved is not on record"}`;
};
const worthOf = (p: Rec, f: Facts): string => `${WORTH}${p.id}-${lastYear(f).year}`;

export const weighsTheCost = activity({
  title: "Manage EHS costs and benefits",
  entry: costSomething,
  exit: leftBehind("each piece of safety or environment work has a figure for what it saved, and a person decided whether it goes on", [
    { record: Metric, which: (r) => r.id.startsWith(SAVED), fields: ["id", "name", "information_need", "kind", "entity", "attribute", "unit", "measurement_function", "limitations", "frequency", "owner"], unless: "the work names its measure already" },
    { record: MetricReading, which: (r) => r.id.startsWith(SAVED), fields: ["id", "metric", "entity", "period_start", "as_of", "components", "value", "source"] },
    { record: Project, which: (r) => r.value["portfolio"] === PORTFOLIO && r.value["status"] !== "proposed" && spent(r), fields: ["benefits"] },
    { record: DecisionRecord, which: (r) => r.id.startsWith(WORTH), fields: ["id", "question", "options", "answer", "reasons", "decided_by", "decided_at", "status"] },
    { record: Request, which: requestsFor(Budget, LINE), fields: RAISED, unless: "the work names the budget it is paid from" },
  ], [MoneySummary, Obligation]),
  tasks: {
    "13.9.3.1.N1": leaving(task.worker.generate({
      title: "Name the measure of what the work saves", act: create(Metric, "id", { ids: [SAVED] }), reads: [Project], prompt: prompts.moneySaved, fills: ["name"],
      each: (f) => unnamed(f).map((p) => ({
        about: measureOf(p), inputs: { work: p.value["name"] },
        fixed: {
          id: measureOf(p), information_need: "Does this work save more than it costs?", kind: "derived", entity: p.id, attribute: "money saved in the period", unit: money(p, "cost_to_date").currency, frequency: "yearly", owner: p.value["sponsor"],
          measurement_function: "what waste, materials, time on rules and lost working days cost in a period of the same length before the work began, less what they cost in this period",
        },
      })),
    }), ["limitations"]),
    "13.9.3.1.N2": task.person({
      title: "Say what the figures take for granted", act: create(Metric, "id", { ids: [SAVED] }), reads: [Project],
      asks: { id: "limitations", text: "You are about to say what this work saves. Which prices and hourly rates do you use, and what do you take for granted?" }, only: (r) => r.id.startsWith(SAVED), fill: ["limitations"], confirm: {},
    }),
    "13.9.3.1.N3": leaving(task.code.compute({
      title: "Open the figure for last year", act: create(MetricReading, "id", { ids: [SAVED] }), reads: [Project],
      compute: (f) => work(f).map((p) => { const id = readingOf(p, f), { first, last } = lastYear(f); return { id, value: { id, metric: measureOf(p), entity: p.id, period_start: first, as_of: last } }; }),
    }), ["components", "source", "value"]),
    "13.9.3.1.N4": task.person({
      title: "Give the costs before and now", act: create(MetricReading, "id", { ids: [SAVED] }), reads: [Project],
      asks: { id: "costs", text: "What did waste, materials, time on rules and lost working days cost last year, and in a period of the same length before the work began? Name each cost and end the name with before or now. Which bills or notes do these figures come from?" },
      only: (r) => r.id.startsWith(SAVED), fill: ["components", "source"], mayFill: ["value"], refuses: cannotCompare, confirm: (r) => ({ value: saved(r) }),
    }),
    "13.9.3.1.N5": leaving(task.worker.generate({
      title: "Put the question whether the work goes on", act: create(DecisionRecord, "id", { ids: [WORTH] }), reads: [Project], mayRead: [Obligation], prompt: prompts.keepChangeStop, fills: ["question", "options"],
      each: (f) => work(f).map((p) => ({ about: worthOf(p, f), inputs: { work: show([p], "name", "purpose", "status"), duties: show(duties(f), "title", "basis", "status") }, fixed: { id: worthOf(p, f), status: "open" } })),
    }), ["answer", "reasons", "decided_by"]),
    "13.9.3.1.N6": task.person({
      title: "Decide whether the work goes on", act: create(DecisionRecord, "id", { ids: [WORTH] }), reads: [Project], mayRead: [Obligation, MetricReading],
      asks: { id: "worth", text: "Here is what it cost and what it saved. Do you keep it, change it or stop it, and why? Count what money does not show too, such as nobody being hurt. Who made this decision?" },
      shows: costAndSaving, only: (r) => r.id.startsWith(WORTH) && r.value["status"] !== "decided", fill: ["answer", "reasons", "decided_by"], confirm: (_r, f) => ({ status: "decided", decided_at: f.today }),
    }),
    "13.9.3.1.N7": request({
      title: "Ask for a budget line", from: "13.9.3.1", wants: Budget, subject: LINE, reads: [Project], mayRead: [MoneySummary], prompt: prompts.budgetLine,
      due: (f) => unfunded(f).map((p) => ({
        of: p.id, inputs: { today: f.today, work: show([p], "name", "budget", "starts", "ends"), left_each_month: show(all(f, MoneySummary), "monthly_net", "as_of") }, basis: [...basisOf(Project, [p]), ...basisOf(MoneySummary, all(f, MoneySummary))],
      })),
    }),
    // Last, because a change to work under way waits for a yes, and what is built on it waits too.
    "13.9.3.1.N8": task.worker.generate({
      title: "Name the measure among the benefits of the work", act: modify(Project, ["benefits"], { notIds: [CONTENT_WORK] }), reads: [Project], prompt: prompts.benefitsKept, fills: ["benefits"],
      each: (f) => unnamed(f).map((p) => ({ about: p.id, inputs: { work: show([p], "name", "purpose", "benefits"), measure: measureOf(p) }, fixed: { id: p.id } })),
      refuse: (r, f) => {
        const p = work(f).find((x) => x.id === r.id), was = p ? benefits(p.value) : [], now = benefits(r.value);
        if (was.some((b, n) => JSON.stringify(b) !== JSON.stringify(now[n]))) return "a benefit named before was changed or left out";
        return now.length === was.length + 1 && now.at(-1)?.metric === `${SAVED}${r.id}` ? null : `it has to add one benefit, whose metric is ${SAVED}${r.id}`;
      },
    }),
  },
});
