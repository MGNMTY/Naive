// 3.4.4: which business goal sales serve, whether what is won and open would reach it, and what a request to Strategy has
// to say of the two. Code works out whether the target is reached. The worker words it, with the words given here for it.
import type { Facts } from "../../../../engine/program/program.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Opportunity } from "../../../../records/types/opportunity.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { nextId, under } from "../../records-under-one-name.ts";
import { all } from "../../what-a-run-reads.ts";
import { names, says } from "../../what-a-text-says.ts";
import { isCurrency, moneyIn } from "../money-in-a-text.ts";
import { firstOf, sameSet } from "../what-is-wrong-with-a-draft.ts";

export const SALES_GOALS = "wants-goal-sales-";
/** The words a request uses when it can propose no number, and why it cannot. */
export const NO_NUMBER = "no number is proposed here", NO_GOAL = "No business goal on record", LACKS_TARGET = "has no target in money", LACKS_DATE = "has no date still to come";
/** The words for how the sales in hand stand against the target. A request says one of them and no other. */
export const STANDS = {
  reach: "would reach that together",
  short: "do not reach that together",
  unknown: "nothing says how much of it they would bring",
  empty: "No opportunity is won or open on record",
} as const;

/** What a business goal asks of sales: a sum of money by a day. */
export type Target = { readonly amount: number; readonly currency: string; readonly due: string };
/** The goal sales serve, with its target when it has one, or else what it lacks. */
export type Served = { readonly goal: Goal; readonly target: Target | null; readonly lacks: readonly string[] };

const read = (f: Facts, goal: Goal): Served => {
  const measure = (goal.measures ?? []).filter((m) => isCurrency(m.unit) && Number.isFinite(Number(m.target ?? Number.NaN))).toSorted((a, b) => Number(b.primary ?? false) - Number(a.primary ?? false))[0];
  const due = goal.due !== undefined && goal.due >= f.today ? goal.due : undefined;
  return { goal, target: measure?.unit !== undefined && due !== undefined ? { amount: Number(measure.target), currency: measure.unit, due } : null, lacks: [...(measure ? [] : [LACKS_TARGET]), ...(due === undefined ? [LACKS_DATE] : [])] };
};
/** The goal of the business as a whole that is in force. One that says how much money by when comes first, and of those the earliest. A goal of the sales function is what this process asks for, so it is never read as the goal to serve. */
export const servedGoal = (f: Facts): Served | null => all(f, Goal).filter((g) => g.status === "active" && g.kind === "venture").map((g) => read(f, g))
  .toSorted((a, b) => Number(b.target !== null) - Number(a.target !== null) || (a.goal.due ?? "9999").localeCompare(b.goal.due ?? "9999") || a.goal.id.localeCompare(b.goal.id))[0] ?? null;

const STAGES: readonly Opportunity["pipeline_stage"][] = ["won", "negotiation", "proposal", "qualified", "lead"];
/** Every opportunity that is not lost, the furthest on first. */
const inHand = (f: Facts): readonly Opportunity[] => all(f, Opportunity).filter((o) => o.pipeline_stage !== "lost").toSorted((a, b) => STAGES.indexOf(a.pipeline_stage) - STAGES.indexOf(b.pipeline_stage) || a.created.localeCompare(b.created) || a.id.localeCompare(b.id));
const sold = (f: Facts): readonly Product[] => all(f, Product).filter((p) => p.status === "live");

/** How the sales in hand stand against a target, and which of them cannot be counted: they have no value, or one in another currency. */
const standing = (f: Facts, t: Target): { readonly is: keyof typeof STANDS; readonly uncounted: readonly Opportunity[] } => {
  const all = inHand(f), counted = all.filter((o) => o.value?.currency === t.currency), sum = counted.reduce((n, o) => n + (o.value?.amount ?? 0), 0);
  return { is: !all.length ? "empty" : !counted.length ? "unknown" : sum >= t.amount ? "reach" : "short", uncounted: counted.length ? all.filter((o) => !counted.includes(o)) : [] };
};

export const goalsBasis = (f: Facts): string[] => {
  const g = servedGoal(f);
  return [...(g ? [`${Goal.id}/${g.goal.id}`] : []), ...sold(f).map((p) => `${Product.id}/${p.id}`), ...inHand(f).map((o) => `${Opportunity.id}/${o.id}`)];
};

/** All the worker is shown. */
export const goalsInputs = (f: Facts): Readonly<Record<string, unknown>> => {
  const g = servedGoal(f), s = g?.target ? standing(f, g.target) : null;
  return {
    goal: g ? { id: g.goal.id, target: g.target, lacks: g.lacks } : null,
    products: sold(f).map((p) => p.name),
    opportunities: inHand(f).map((o) => ({ id: o.id, pipeline_stage: o.pipeline_stage, value: o.value ?? null })),
    say: s ? STANDS[s.is] : null,
    not_counted: s?.uncounted.map((o) => ({ id: o.id, because: o.value ? `its value is in ${o.value.currency}` : "it has no value recorded" })) ?? [],
  };
};

const targetUnsaid = (about: string, t: Target): string | null => firstOf([
  !moneyIn(about).some((m) => m.currency === t.currency && m.amount === t.amount) && `it does not name the target, ${t.currency} ${t.amount}`,
  !names(about, t.due) && `it does not name the date, ${t.due}`,
]);
/** What a request says that the records no longer do, or null. An open request is brought up to date by this and its basis alone. */
export const goalsProblem = (about: string, f: Facts): string | null => {
  const g = servedGoal(f), live = sold(f), gone = all(f, Product).filter((p) => p.status !== "live" && says(about, p.name) && !live.some((l) => says(l.name, p.name)));
  const products = [...live.map((p) => !says(about, p.name) && `it does not name ${p.name}, which can be sold`), gone.length > 0 && `it names ${gone.map((p) => p.name).join(", ")}, which cannot be sold`];
  if (!g?.target) return firstOf([
    !says(about, NO_NUMBER) && `it does not say "${NO_NUMBER}"`, moneyIn(about).length > 0 && "it names a sum of money that no goal on record asks for",
    g === null && !says(about, NO_GOAL) && `it does not say "${NO_GOAL}"`, g !== null && !names(about, g.goal.id) && `it does not name the goal ${g.goal.id}`,
    ...(g?.lacks ?? []).map((l) => !says(about, l) && `it does not say that the goal ${l}`), ...products,
  ]);
  const { is } = standing(f, g.target);
  return firstOf([
    !names(about, g.goal.id) && `it does not name the goal ${g.goal.id}`, targetUnsaid(about, g.target), says(about, NO_NUMBER) && "it proposes no number, and the goal has one",
    ...Object.entries(STANDS).map(([k, words]) => (k === is) !== says(about, words) && (k === is ? `it does not say "${words}"` : `it says "${words}", and that is not so`)), ...products,
  ]);
};
/** What is wrong with a draft, which has to say more: what is not counted, and no sum but the target, because the gap moves with every sale. */
export const goalsDraftProblem = (about: string, f: Facts): string | null => {
  const t = servedGoal(f)?.target, left = t ? standing(f, t).uncounted.filter((o) => !names(about, o.id)) : [];
  return firstOf([goalsProblem(about, f), left.length > 0 && `it does not say that ${left.map((o) => o.id).join(", ")} is not counted`, t != null && moneyIn(about).some((m) => m.currency !== t.currency || m.amount !== t.amount) && "it names a sum that is not the target"]);
};

const base = (f: Facts): string => `${SALES_GOALS}${f.today.slice(0, 4)}`;
/** The requests of this year, first to last. */
export const goalRequests = (f: Facts): readonly Request[] => under(all(f, Request), base(f));
/** The id of the request to raise now, or null. One a person has answered gets another beside it only for a new target, a new date, or a gap that opened or closed. */
export const requestToRaise = (f: Facts): string | null => {
  const last = goalRequests(f).at(-1), id = nextId(goalRequests(f), base(f), f.today), t = servedGoal(f)?.target;
  if (!last) return id;
  if (last.status === "requested" || !t) return null;
  return targetUnsaid(last.about, t) !== null || says(last.about, STANDS.reach) !== (standing(f, t).is === "reach") ? id : null;
};
/** The open request that no longer says what the records do. */
export const requestToRedraw = (f: Facts): Request | null => { const last = goalRequests(f).at(-1); return last?.status === "requested" && (goalsProblem(last.about, f) !== null || !sameSet(last.basis ?? [], goalsBasis(f))) ? last : null; };
