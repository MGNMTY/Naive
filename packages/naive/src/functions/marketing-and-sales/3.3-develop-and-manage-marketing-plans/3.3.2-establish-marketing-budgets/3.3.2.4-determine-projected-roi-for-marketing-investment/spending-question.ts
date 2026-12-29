// 3.3.2.4 "Determine projected ROI for marketing investment": the rules of the one question it puts to a person, whether
// to spend what a marketing plan asks for. Code words the question, copies the outcomes and works out every sum and day.
// A worker only says what speaks for and against. Everything here is pure, and the program (../program.ts) names it.
import type { Brief, Facts, Rec } from "../../../../../engine/program/program.ts";
import { daysBetween } from "../../../../../platform/clock.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { MarketingPlan } from "../../../../../records/types/marketing-plan.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { AGENT, citing, isUnanswered, wrongReasons } from "../../../reasons-and-choices.ts";
import { all, refusedIn } from "../../../what-a-run-reads.ts";

const SPEND = "Spend what the plan asks for";
/** A money summary older than this many days says nothing about today. */
const A_MONTH = 31;
const idOf = (plan: MarketingPlan): string => `marketing-spend-${plan.id}`;
const planRef = (plan: MarketingPlan): string => `marketing-plan/${plan.id}`;
const MONEY = "money-summary";

type Asking = MarketingPlan & { readonly budget_request: NonNullable<MarketingPlan["budget_request"]> };
const sum = (m: Asking["budget_request"]): string => `${m.value} ${m.currency}`;
/** The plans that ask for a sum. A plan that was retired or replaced asks for nothing. */
export const plansAsking = (f: Facts): readonly Asking[] => all(f, MarketingPlan).filter((p): p is Asking => p.budget_request !== undefined && p.status !== "retired" && p.status !== "superseded");
const askedOf = (f: Facts, plan: MarketingPlan): DecisionRecord | undefined => all(f, DecisionRecord).find((d) => d.id === idOf(plan));

const questionOf = (p: Asking): string => `Should the business spend the ${sum(p.budget_request)} the marketing plan ${p.id} asks for, spend less, or put the money elsewhere?`;
const outcomesOf = (p: Asking): NonNullable<DecisionRecord["outcomes"]> => p.objectives.map((o) => ({ id: o.id, projected: o.statement, ...(o.measure === undefined ? {} : { measure: o.measure }), ...(o.by === undefined ? {} : { by: o.by }) }));

/** An amount in whole money, from the minor units a money summary counts in. */
const whole = (m: NonNullable<MoneySummary["cash"]>) => ({ value: m.amount / 10 ** (new Intl.NumberFormat("en", { style: "currency", currency: m.currency }).resolvedOptions().maximumFractionDigits ?? 2), currency: m.currency });
/** What the worker is shown of the business's cash. A summary that is too old is shown by its day alone, so no reason can claim anything about today from it. */
const cashAt = (f: Facts) => {
  const m = all(f, MoneySummary)[0];
  if (!m) return { state: "none" as const, says: "No money summary is on record." };
  const day = (m.as_of ?? m.synced_at)?.slice(0, 10);
  if (day === undefined || daysBetween(day, f.today) > A_MONTH) return { state: "old" as const, ref: MONEY, as_of: day ?? "a day it does not name" };
  return { state: "fresh" as const, ref: MONEY, as_of: day, ...(m.cash ? { cash: whole(m.cash) } : {}), ...(typeof m.runway_months === "number" ? { runway_months: m.runway_months } : {}) };
};

const shownFor = (f: Facts, p: Asking) => ({ today: f.today, plan: { ref: planRef(p), period: p.period, objectives: p.objectives, asks_for: p.budget_request }, cash: cashAt(f) });
const briefFor = (f: Facts, p: Asking): Brief => {
  const now = askedOf(f, p);
  return {
    about: idOf(p), inputs: { ...shownFor(f, p), ...(now?.reasons ? { reasons_now: now.reasons } : {}) },
    fixed: { id: idOf(p), question: questionOf(p), class: "spend-money", status: now?.status ?? "open", options: [SPEND, "Spend less", "Put the money elsewhere"], outcomes: outcomesOf(p) },
  };
};
/** The questions nobody has answered, to be brought up to date with the plan and the cash. */
export const toRedraw = (f: Facts): readonly Brief[] => plansAsking(f).filter((p) => { const d = askedOf(f, p); return d !== undefined && isUnanswered(d); }).map((p) => briefFor(f, p));
/** The plans whose question was never put. */
export const toAsk = (f: Facts): readonly Brief[] => plansAsking(f).filter((p) => !askedOf(f, p)).map((p) => briefFor(f, p));

/** What is wrong with the reasons of one question, or null: each side of the choice has to rest on what is on record now. */
export const wrongWith = (draft: Rec, f: Facts): string | null => {
  const p = plansAsking(f).find((x) => idOf(x) === draft.id), reasons = (draft.value as DecisionRecord).reasons ?? [];
  if (!p) return `no marketing plan asks for money under ${draft.id}`;
  const shown = shownFor(f, p), cash = shown.cash, wrong = wrongReasons(reasons, [planRef(p), ...(cash.state === "none" ? [] : [MONEY])], shown, (r) => cash.state === "none" && r.kind === "context");
  if (wrong !== null) return wrong;
  const on = (ref: string) => citing(reasons, ref);
  if (!on(planRef(p)).length) return `no reason says what the money is asked for, resting on ${planRef(p)}`;
  if (cash.state === "none") return reasons.some((r) => r.kind === "context" && !r.citations?.length) ? null : "no money summary is on record, and no reason of kind context says that what the business can afford was not looked at";
  if (cash.state === "old") return on(MONEY).length && on(MONEY).every((r) => r.kind === "context" && r.claim.includes(cash.as_of)) ? null : `the money summary is too old to speak for or against, so a reason that rests on it is of kind context and names ${cash.as_of}`;
  return on(MONEY).length ? null : `no reason says what the spending does to the cash, resting on ${MONEY}`;
};

/** The sum a person agreed to, read from the words this activity put to them, or null when their answer agreed to none. */
const agreed = (d: DecisionRecord): string | null => {
  const [, kept] = /^Keep to the (\S+ [A-Z]{3}) that was agreed$/.exec(d.answer ?? "") ?? [], [, raised] = /^Spend the (\S+ [A-Z]{3}) the plan now asks for$/.exec(d.answer ?? "") ?? [];
  const [, first] = /^Should the business spend the (\S+ [A-Z]{3}) the marketing plan /.exec(d.question) ?? [];
  return kept ?? raised ?? (d.answer === SPEND ? first ?? null : null);
};
/** The sum the last words put to a person were about: the ones that wait, else the ones they answered. */
const lastAsked = (d: DecisionRecord): string | undefined => [d.proposed?.options?.at(-1), d.options?.at(-1), d.question].flatMap((s) => /^(?:Spend the|Should the business spend the) (\S+ [A-Z]{3}) the /.exec(s ?? "")?.[1] ?? [])[0];
/** The answered questions whose plan now asks for another sum, each with a new answer beside it that goes no further than what was agreed. When the plan is back at the agreed sum, what waited is taken away. */
export const toProposeAgain = (f: Facts): readonly Rec[] => plansAsking(f).flatMap((p) => {
  const d = askedOf(f, p), now = sum(p.budget_request);
  if (d?.status !== "decided" || lastAsked(d) === now) return [];
  const was = agreed(d);
  if (was === now) { const { proposed: _waits, ...stands } = d; return [{ id: d.id, value: stands }]; }
  const keep = was === null ? `Keep to the answer that was given: ${d.answer ?? "none"}` : `Keep to the ${was} that was agreed`;
  return [{ id: d.id, value: { ...d, proposed: { answer: keep, options: [keep, `Spend the ${now} the plan now asks for`], drafted_by: AGENT } } }];
});

/** What is still wrong once the tasks have run: a plan with no question, or an open question that is not about the plan as it is. */
export const spendingWrong = (...tasks: readonly string[]) => (f: Facts): readonly string[] => [
  ...refusedIn(f, ...tasks),
  ...plansAsking(f).flatMap((p) => {
    const d = askedOf(f, p), now = sum(p.budget_request);
    if (!d) return [`nobody is asked about the ${now} of ${p.id}`];
    // The new answer beside a given one is held for a person, so it is not live and no check can ask for it here.
    if (!isUnanswered(d)) return [];
    if (d.question !== questionOf(p) || JSON.stringify(d.outcomes) !== JSON.stringify(outcomesOf(p))) return [`${d.id} does not ask about ${p.id} as it is now`];
    const wrong = wrongWith({ id: d.id, value: d }, f);
    return wrong === null ? [] : [`${d.id}: ${wrong}`];
  }),
];
