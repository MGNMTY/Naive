// 9.4.1.3: puts the question of each large project to a person with what speaks for and against it, and asks for a project to be
// opened once somebody approved it with an amount. The question, the options and what is promised are code's. A model words the reasons.
import { Struct } from "effect";
import { create, modify, placeOf } from "../../../../../engine/program/acts.ts";
import { task, type Brief, type Check, type Facts, type Prompt, type Task } from "../../../../../engine/program/program.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { goodEnough, inWords, listed, recordsOf, rounded, sum, wantOf, type Asks, type Figures, type Kept, type Want } from "../../../figures-and-requests.ts";
import { amountsOf, decisionsOn, fileOfProject, forecastFor, isCosted, numbersIn, projectsIn, setAside, unsourced, type Costed, type Plan } from "../../project-money.ts";

type Reason = NonNullable<DecisionRecord["reasons"]>[number];
type Question = Kept<DecisionRecord>;
const DAYS_TO_ANSWER = 10;
const NAMED = "invest-";
const proposed = (f: Facts): readonly Plan[] => projectsIn(f, "proposed");

/** The limit above which spending goes to a person, from the agreed policies. Of several the lowest counts. */
const limitFor = (f: Facts, currency: string) => recordsOf(f, Policy).filter((p) => p.value.status === "approved").flatMap((p) => (p.value.limits ?? []).flatMap((l) =>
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
    ...(x ? [{ ref: `forecast/${x.id}`, says: income ? `the income it expects in all is ${inWords({ value: income, currency })}` : "it expects no income", ...(income ? { figure: income } : {}) }] : []),
    ...[...new Set(lines.map((l) => l.budget))].map((id) => { const value = sum(lines.filter((l) => l.budget === id).map((l) => l.amount)); return { ref: `budget/${id}`, says: `the money it sets aside for the project is ${inWords({ value, currency })}`, figure: value }; }),
    ...(limit ? [{ ref: `policy/${limit.policy.id}`, says: `${limit.limit.name}: ${inWords({ value: limit.value, currency })}`, figure: limit.value }] : []),
  ];
};
/** What is wrong with the reasons as the records stand, or null: a reason with no source or one it was not given, or a figure left out. */
const wrongWith = (reasons: readonly Reason[], grounds: readonly Ground[]): string | null => {
  const refs = (r: Reason): readonly string[] => (r.citations ?? []).map((c) => c.ref), stray = reasons.find((r) => !refs(r).length || refs(r).some((ref) => !grounds.some((g) => g.ref === ref)));
  if (!reasons.length) return "there is no reason for or against";
  if (stray) return `"${stray.claim}" does not cite one of ${grounds.map((g) => g.ref).join(", ")}`;
  const left = grounds.find((g) => g.figure !== undefined && !reasons.some((r) => refs(r).includes(g.ref) && numbersIn(r.claim).includes(g.figure ?? NaN)));
  return left ? `no reason that cites ${left.ref} says ${left.figure}` : null;
};

const dayAfter = (today: string, days: number): string => new Date(Date.parse(`${today}T00:00:00Z`) + days * 86400000).toISOString().slice(0, 10);
/** The fields of a question that follow from the records, so they are never a model's. The day it is due stays once it is set, unless the project has a start. */
const factsOf = (f: Facts, p: Costed, was?: Question) => {
  const { name, starts, ends, budget, benefits = [] } = p.value, x = forecastFor(f, p), income = x ? sum(amountsOf(x, "in", budget.currency)) : 0, by = ends ? { by: ends } : {};
  return {
    question: `Should the business put ${inWords(budget)} into ${name}?`,
    due: starts && starts > f.today ? `${starts}T00:00:00Z` : was?.value.due ?? `${dayAfter(f.today, DAYS_TO_ANSWER)}T00:00:00Z`,
    options: [`Approve ${inWords(budget)}`, "Approve a smaller amount", "Put it off", "Refuse"],
    outcomes: [
      ...benefits.map((b, i) => ({ id: `benefit-${i + 1}`, projected: b.target === undefined ? b.what : `${b.what}, to reach ${b.target}`, ...by, ...(b.metric ? { measure: b.metric } : {}) })),
      ...(income ? [{ id: "money", projected: `${inWords({ value: income, currency: budget.currency })} of income, as the forecast expects`, ...by }] : []),
    ],
  };
};
/** One question for each project. One about a new amount carries the amount in its name, because the first keeps its answer. */
const nameOf = (f: Facts, p: Costed): string => decisionsOn(f, p).length ? `${NAMED}${p.id}-${p.value.budget.value}` : `${NAMED}${p.id}`;
const isStale = (f: Facts, p: Costed, was: Question): boolean => Object.entries(factsOf(f, p, was)).some(([k, v]) => JSON.stringify(Object.entries(was.value).find(([field]) => field === k)?.[1]) !== JSON.stringify(v)) || wrongWith(was.value.reasons ?? [], groundsOf(f, p)) !== null;
/** The open questions that no longer say what the records say. One a person worded is that person's to change. */
const stale = (f: Facts) => undecided(f).flatMap((p) => { const was = openOn(f, p); return was?.id.startsWith(NAMED) && isStale(f, p, was) ? [{ p, was }] : []; });

const brief = (f: Facts, p: Costed): Brief["inputs"] => {
  const x = forecastFor(f, p), { name, purpose, kind, budget, starts, ends, benefits } = p.value;
  return {
    project: { name, purpose, kind, "asks for": budget, starts, ends, benefits },
    forecast: x ? { assumptions: x.value.assumptions, lines: x.value.lines } : "nobody has made a forecast for this project",
    budget: setAside(f, p).length ? setAside(f, p) : "no budget sets money aside for this project",
    policy: recordsOf(f, Policy).filter((r) => r.value.status === "approved" && r.id === limitFor(f, budget.currency)?.policy.id).map((r) => ({ rules: r.value.rules.map((rule) => rule.text), limits: r.value.limits })),
    "what a reason may cite, and what it has to say": groundsOf(f, p),
  };
};
const READS = [Project, Forecast], MAY_READ = [Budget, Policy, DecisionRecord], WORDED = { reads: READS, mayRead: MAY_READ, fills: ["id", "reasons"] };
const refuse = (draft: { readonly id: string; readonly value: object }, f: Facts): string | null => {
  const p = undecided(f).find((x) => (openOn(f, x)?.id ?? nameOf(f, x)) === draft.id), reasons = Object.entries(draft.value).find(([k]) => k === "reasons")?.[1];
  return p ? wrongWith(Array.isArray(reasons) ? reasons : [], groundsOf(f, p)) : null;
};
export const putsQuestions = (prompts: { readonly put: Prompt; readonly putAgain: Prompt }): Readonly<Record<string, Task>> => ({
  "9.4.1.3.N1": task.worker.generate({
    title: "Put the question of each large project", act: create(DecisionRecord, "id", { ids: [NAMED] }), ...WORDED, prompt: prompts.put, refuse,
    each: (f) => undecided(f).filter((p) => !openOn(f, p)).map((p) => ({
      about: nameOf(f, p), inputs: brief(f, p),
      fixed: { id: nameOf(f, p), ...factsOf(f, p), decides: { record: Project.id, path: fileOfProject(p.id) }, class: "spend-money", status: "open", provenance: { drafted_by: { kind: "agent" } } },
    })),
  }),
  "9.4.1.3.N2": task.worker.generate({
    title: "Bring each open question up to date", act: modify(DecisionRecord, ["question", "due", "options", "reasons", "outcomes"], { ids: [NAMED] }), ...WORDED, prompt: prompts.putAgain, refuse,
    each: (f) => stale(f).map(({ p, was }) => ({ about: was.id, inputs: brief(f, p), fixed: { ...Struct.omit(was.value, ["reasons"]), ...factsOf(f, p, was) } })),
  }),
});

/** The answer that agrees money: it approves and says how much. */
const approval = (f: Facts, p: Plan): Question | undefined => { const last = newest(decisionsOn(f, p).filter((d) => d.value.status === "decided")); return /^\s*approve/i.test(last?.value.answer ?? "") && numbersIn(last?.value.answer ?? "").length ? last : undefined; };
export const projectsToOpen: Asks<Want> = {
  from: "9.4.1.3", reads: READS, mayRead: MAY_READ,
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
    return agreed ? [{ ...wantOf(Project, p.id, [`project/${p.id}`, `decision-record/${agreed.id}`]), about: `Open the project ${p.value.name}${p.value.starts ? `, starting on ${p.value.starts}` : ""}. What was agreed: ${(agreed.value.answer ?? "").trim().replace(/\.$/, "")}.` }] : [];
  }),
};
const missingCase = (f: Facts): readonly string[] => {
  const agreed = recordsOf(f, Forecast).filter((x) => x.value.status === "approved"), budgets = recordsOf(f, Budget).filter((b) => b.value.scenario === "base");
  return [
    ...(agreed.length ? agreed.filter((x) => proposed(f).some((p) => p.id === x.value.project)).flatMap(unsourced) : ["an approved forecast of what a project would bring back"]),
    ...(budgets.length && !budgets.some((b) => b.value.lines.some((l) => l.project)) ? ["which line of the budget pays for a project"] : []),
  ];
};

/** Each question is put and says what the records say. A question held for a person's yes is not live yet, so the run that drew it up says so itself. */
export const questionsPut: Check = {
  says: "every open question says what the records say", reads: [...READS, ...MAY_READ].map(placeOf),
  check: (f) => { const behind = stale(f).map(({ was }) => was.id); return { ok: !behind.length, why: behind.length ? `${listed(behind)} no longer says what the records say` : "every open question is up to date" }; },
};
export const leftAfterApproval = (f: Facts): Figures => ({
  "What an approval would leave of the money set aside": recordsOf(f, Budget).length ? Object.fromEntries(undecided(f).flatMap((p) => { const lines = setAside(f, p); return lines.length ? [[p.id, rounded(sum(lines.map((l) => l.amount)) - p.value.budget.value)]] : []; })) : null,
});
/** The proposed projects no question is put for, because their amount is within what may be spent without asking. */
export const withinTheLimit = (f: Facts): readonly string[] => proposed(f).filter(isCosted).filter((p) => !isLarge(f, p) && !decisionsOn(f, p).length).map((p) => `${p.id} is within the limit that may be spent without a decision of its own`);
