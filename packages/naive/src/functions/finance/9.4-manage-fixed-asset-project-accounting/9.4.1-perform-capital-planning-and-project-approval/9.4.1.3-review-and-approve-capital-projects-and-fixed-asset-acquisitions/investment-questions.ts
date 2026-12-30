// 9.4.1.3: puts the question of each large project to a person with what speaks for and against it, and asks for a project to be
// opened once somebody approved it with an amount. The question, the options and what is promised are code's. A model words the reasons.
import { placeOf } from "../../../../../engine/program/acts.ts";
import type { Check, Facts } from "../../../../../engine/program/program.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import type { Guarded } from "../../../asks-for-records.ts";
import { DRAWN_UP, notPut, type Inquiry } from "../../../open-questions.ts";
import { moneyForecasts } from "../../../money-forecasts.ts";
import { addDays, goodEnough, kept, type Kept } from "../../../records-of-a-run.ts";
import { amountsOf, APPROVAL, decisionsOn, fileOfProject, forecastFor, isCosted, projectsIn, setAside, unsourced, type Costed, type Plan } from "../../project-money.ts";
import { amountInWords, numbersIn, rounded, sum, type Figures } from "../../../figures-and-words.ts";

type Reason = NonNullable<DecisionRecord["reasons"]>[number];
type Question = Kept<DecisionRecord>;
const DAYS_TO_ANSWER = 10;
const proposed = (f: Facts): readonly Plan[] => projectsIn(f, "proposed");

/** The limit above which spending goes to a person, from the agreed policies. Of several the lowest counts. */
const limitFor = (f: Facts, currency: string) => kept(f, Policy).filter((p) => p.value.status === "approved").flatMap((p) => (p.value.limits ?? []).flatMap((l) =>
  l.amount?.currency === currency && /spend|invest|capital/i.test(`${l.id} ${l.name}`) ? [{ policy: p, limit: l, value: l.amount.value }] : [])).toSorted((a, b) => a.value - b.value)[0];
const isLarge = (f: Facts, p: Costed): boolean => { const limit = limitFor(f, p.value.budget.currency); return !limit || p.value.budget.value > limit.value; };

const newest = (all: readonly Question[]): Question | undefined => all.toSorted((a, b) => (b.value.decided_at ?? "").localeCompare(a.value.decided_at ?? ""))[0];
const openOn = (f: Facts, p: Plan): Question | undefined => decisionsOn(f, p).find((d) => d.value.status === "open");
/** Whether an answer still covers the project. An answer covers the amounts it and its question name, and one that names none covers any. */
const covers = (d: Question, p: Costed): boolean => { const named = [...numbersIn(d.value.question), ...numbersIn(d.value.answer ?? "")]; return !named.length || named.includes(p.value.budget.value); };
/** Whether nobody was asked about the project yet, or it now asks for an amount no answer covers. A question somebody withdrew is not put again. */
const isNew = (f: Facts, p: Costed): boolean => { const all = decisionsOn(f, p), last = newest(all); return isLarge(f, p) && (!last || !openOn(f, p) && last.value.status === "decided" && !covers(last, p)); };
const undecided = (f: Facts): readonly Costed[] => proposed(f).filter(isCosted).filter((p) => isNew(f, p) || openOn(f, p));

/** What the reasons have to say: each figure the records hold, beside the record it is in. */
interface Ground { readonly ref: string; readonly says: string; readonly figure?: number }
const groundsOf = (f: Facts, p: Costed): readonly Ground[] => {
  const { currency } = p.value.budget, x = forecastFor(f, p), lines = setAside(f, p), limit = limitFor(f, currency), income = x ? sum(amountsOf(x, "in", currency)) : 0;
  return [
    { ref: `project/${p.id}`, says: `what it is for: ${p.value.purpose}` },
    ...(x ? [{ ref: `forecast/${x.id}`, says: income ? `the income it expects in all is ${amountInWords({ value: income, currency })}` : "it expects no income", ...(income ? { figure: income } : {}) }] : []),
    ...[...new Set(lines.map((l) => l.budget))].map((id) => { const value = sum(lines.filter((l) => l.budget === id).map((l) => l.amount)); return { ref: `budget/${id}`, says: `the money it sets aside for the project is ${amountInWords({ value, currency })}`, figure: value }; }),
    ...(limit ? [{ ref: `policy/${limit.policy.id}`, says: `${limit.limit.name}: ${amountInWords({ value: limit.value, currency })}`, figure: limit.value }] : []),
  ];
};
/** What is wrong with the reasons as the records stand, or null: a reason with no source or one it was not given, or a figure left out. */
const faultIn = (reasons: readonly Reason[], grounds: readonly Ground[]): string | null => {
  const refs = (r: Reason): readonly string[] => (r.citations ?? []).map((c) => c.ref), stray = reasons.find((r) => !refs(r).length || refs(r).some((ref) => !grounds.some((g) => g.ref === ref)));
  if (!reasons.length) return "there is no reason for or against";
  if (stray) return `"${stray.claim}" does not cite one of ${grounds.map((g) => g.ref).join(", ")}`;
  const left = grounds.find((g) => g.figure !== undefined && !reasons.some((r) => refs(r).includes(g.ref) && numbersIn(r.claim).includes(g.figure ?? NaN)));
  return left ? `no reason that cites ${left.ref} says ${left.figure}` : null;
};

/** The fields of a question that follow from the records, so they are never a model's. The day it is due stays once it is set, unless the project has a start. */
const settledFor = (f: Facts, p: Costed, was?: Question) => {
  const { name, starts, ends, budget, benefits = [] } = p.value, x = forecastFor(f, p), income = x ? sum(amountsOf(x, "in", budget.currency)) : 0, by = ends ? { by: ends } : {};
  return {
    question: `Should the business put ${amountInWords(budget)} into ${name}?`,
    due: starts && starts > f.today ? `${starts}T00:00:00Z` : was?.value.due ?? `${addDays(f.today, DAYS_TO_ANSWER)}T00:00:00Z`,
    options: [`Approve ${amountInWords(budget)}`, "Approve a smaller amount, and say how much", "Put it off", "Refuse"],
    outcomes: [
      ...benefits.map((b, i) => ({ id: `benefit-${i + 1}`, projected: b.target === undefined ? b.what : `${b.what}, to reach ${b.target}`, ...by, ...(b.metric ? { measure: b.metric } : {}) })),
      ...(income ? [{ id: "money", projected: `${amountInWords({ value: income, currency: budget.currency })} of income, as the forecast expects`, ...by }] : []),
    ],
  };
};
/** One question for each project. One about a new amount carries the amount in its name, because the first keeps its answer. */
const nameOf = (f: Facts, p: Costed): string => decisionsOn(f, p).length ? `${APPROVAL}${p.id}-${p.value.budget.value}` : `${APPROVAL}${p.id}`;
const shownFor = (f: Facts, p: Costed): Readonly<Record<string, unknown>> => {
  const x = forecastFor(f, p), { name, purpose, kind, budget, starts, ends, benefits } = p.value;
  return {
    project: { name, purpose, kind, "asks for": budget, starts, ends, benefits },
    forecast: x ? { assumptions: x.value.assumptions, lines: x.value.lines } : "nobody has made a forecast for this project",
    budget: setAside(f, p).length ? setAside(f, p) : "no budget sets money aside for this project",
    policy: kept(f, Policy).filter((r) => r.value.status === "approved" && r.id === limitFor(f, budget.currency)?.policy.id).map((r) => ({ rules: r.value.rules.map((rule) => rule.text), limits: r.value.limits })),
    "what a reason may cite, and what it has to say": groundsOf(f, p),
  };
};
const READS = [Project, Forecast] as const, MAY_READ = [Budget, Policy, DecisionRecord] as const;
/** The question of each large project. The question, the options, the day and what is promised are code's, and the reasons are a model's. One a person worded is that person's to change. */
export const investing: Inquiry = {
  ids: APPROVAL, reads: READS, mayRead: MAY_READ, words: ["reasons"], settles: ["question", "due", "options", "outcomes"],
  questions: (f) => undecided(f).flatMap((p) => {
    const was = openOn(f, p), inputs = shownFor(f, p);
    return was && !was.id.startsWith(APPROVAL) ? [] : [{
      id: nameOf(f, p), ...(was ? { standing: was } : {}), settled: settledFor(f, p, was), inputs, held: { must: [], shows: inputs }, refuse: (d) => faultIn(d.reasons ?? [], groundsOf(f, p)),
      opensWith: { ...DRAWN_UP, decides: { record: Project.id, path: fileOfProject(p.id) }, class: "spend-money" },
    }];
  }),
};

const approved = (f: Facts, p: Plan): Question | undefined => { const last = newest(decisionsOn(f, p).filter((d) => d.value.status === "decided")); return /^\s*approve/i.test(last?.value.answer ?? "") ? last : undefined; };
const saysHowMuch = (d: Question): boolean => numbersIn(d.value.answer ?? "").length > 0;
/** The answer that agrees money: it approves and says how much. */
const approval = (f: Facts, p: Plan): Question | undefined => { const last = approved(f, p); return last && saysHowMuch(last) ? last : undefined; };
/** The projects a person approved without saying for how much, so nobody asked to open them. */
export const approvedWithNoAmount = (f: Facts): readonly string[] => proposed(f).flatMap((p) => { const last = approved(f, p); return last && !saysHowMuch(last) ? [`${p.id} was approved, but ${last.id} does not say how much, so nobody was asked to open it`] : []; });
export const projectsToOpen: Guarded = {
  from: "9.4.1.3", types: [Project], reads: READS, mayRead: MAY_READ,
  ready: goodEnough({
    says: "a proposed project says what it asks for, a forecast rests on named sources, and a budget says which project it pays for", needs: [Project, Forecast], weighs: [Budget],
    lacking: (f) => [
      ...(proposed(f).length ? proposed(f).filter((p) => !isCosted(p)).map((p) => `how much project ${p.id} asks for`) : ["a project that is proposed"]),
      ...missingCase(f),
    ],
    opens: (f) => proposed(f).some(isCosted) && !missingCase(f).length,
  }),
  wants: (f) => proposed(f).flatMap((p) => {
    const agreed = approval(f, p);
    return agreed ? [{ type: Project, subject: { type: Project, id: p.id }, basis: [`project/${p.id}`, `decision-record/${agreed.id}`], about: `Open the project ${p.value.name}${p.value.starts ? `, starting on ${p.value.starts}` : ""}. What was agreed: ${(agreed.value.answer ?? "").trim().replace(/\.$/, "")}.` }] : [];
  }),
};
const missingCase = (f: Facts): readonly string[] => {
  const agreed = moneyForecasts(f).filter((x) => x.value.status === "approved"), budgets = kept(f, Budget).filter((b) => b.value.scenario === "base");
  return [
    ...(agreed.length ? agreed.filter((x) => proposed(f).some((p) => p.id === x.value.project)).flatMap(unsourced) : ["an approved forecast of what a project would bring back"]),
    ...(budgets.length && !budgets.some((b) => b.value.lines.some((l) => l.project)) ? ["which line of the budget pays for a project"] : []),
  ];
};

/** Each open question says what the records say. A new one is not asked for here, because it is held for a person's yes and is not live yet. */
export const questionsPut: Check = {
  says: "every open question says what the records say", reads: [...READS, ...MAY_READ].map(placeOf),
  check: (f) => { const behind = notPut(f, { ...investing, questions: (now) => investing.questions(now).filter((q) => q.standing) }); return { ok: !behind.length, why: behind.join("; ") || "every open question is up to date" }; },
};
export const leftAfterApproval = (f: Facts): Figures => ({
  "What an approval would leave of the money set aside": kept(f, Budget).length ? Object.fromEntries(undecided(f).flatMap((p) => { const lines = setAside(f, p); return lines.length ? [[p.id, rounded(sum(lines.map((l) => l.amount)) - p.value.budget.value)]] : []; })) : null,
});
/** The proposed projects no question is put for, because their amount is within what may be spent without asking. */
export const withinTheLimit = (f: Facts): readonly string[] => proposed(f).filter(isCosted).filter((p) => !isLarge(f, p) && !decisionsOn(f, p).length).map((p) => `${p.id} is within the limit that may be spent without a decision of its own`);
