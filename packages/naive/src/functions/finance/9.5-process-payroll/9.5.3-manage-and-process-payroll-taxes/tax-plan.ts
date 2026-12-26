// The payroll tax plan of a year: what each benefit the business may offer would save, what the plan has saved so far, and
// where it lags. Every figure is worked out here, so the model that words the plan is given them and never asked for one.
import type { Facts } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Filing } from "../../../../records/types/filing.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { PayRun } from "../../../../records/types/pay-run.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import type { TaxRegistration } from "../../../../records/types/tax-registration.record.ts";
import { inWords, oneOrEach, rounded, total, wrongWith, type Held } from "../../figures-and-words.ts";
import type { Question } from "../../open-questions.ts";
import { inForce, type Limit } from "../../policies-in-force.ts";
import { fileOf, readerOf, type Kept } from "../../records-of-a-run.ts";
import { allRuns, completedRuns, countsFor, inYear, isComing, itemsOf, monthsInto, payrollRegistrations, taxName, yearlyPay } from "./pay-and-tax.ts";

const PLAN = "payroll-tax-plan-";
const obligations = readerOf(Obligation), plans = readerOf(DecisionRecord, PLAN), filings = readerOf(Filing);
const yearOf = (f: Facts): number => Number(f.today.slice(0, 4));

/** The yearly limits of the benefits the business may offer: the money limits of the policies on work that set any. */
type Benefit = Limit & { readonly amount: NonNullable<Limit["amount"]> };
const hasAmount = (l: Limit): l is Benefit => l.amount !== undefined;
const benefitPolicies = (f: Facts): readonly Policy[] => inForce(f, "labour").filter((p) => p.limits?.some((l) => hasAmount(l) || l.text === undefined));
export const benefits = (f: Facts): readonly Benefit[] => benefitPolicies(f).flatMap((p) => p.limits ?? []).filter(hasAmount);
export const limitsNotWritten = (f: Facts): readonly string[] => {
  const all = benefitPolicies(f).flatMap((p) => p.limits ?? []);
  return all.length ? all.filter((l) => !hasAmount(l) && l.text === undefined).map((l) => `the policy limit "${l.name}" gives no amount for this year`) : ["no approved policy says which benefits may be offered and up to what amount"];
};

// 9.5.3.1: what each benefit would save this year.

const active = (f: Facts): readonly TaxRegistration[] => payrollRegistrations(f).filter((r) => r.status === "active");
export const nothingToPlan = (f: Facts): boolean => active(f).length === 0;
/** The runs the year is worked out from: this year's, or last year's while nobody has been paid yet this year. */
const runsToPlanFrom = (f: Facts): readonly PayRun[] => {
  const done = completedRuns(f), now = done.filter((r) => inYear(r.pay_date, yearOf(f)));
  return now.length ? now : done.filter((r) => inYear(r.pay_date, yearOf(f) - 1));
};
/** What an employer owes on one person's pay for a year. Pay above the wage base owes nothing. */
const taxOn = (reg: TaxRegistration, pay: number): number => Math.min(pay, reg.wage_base?.amount.value ?? pay) * (reg.rate_percent ?? 0) / 100;
type Place = { readonly reg: TaxRegistration; readonly pay: readonly number[]; readonly currency: string };
const places = (f: Facts): readonly Place[] => active(f).flatMap((reg) => {
  const runs = runsToPlanFrom(f).filter((r) => countsFor(r, reg));
  return [...new Set(runs.map((r) => r.currency))].map((currency) => ({ reg, currency, pay: [...yearlyPay(runs.filter((r) => r.currency === currency), yearOf(f)).values()] }));
});
/** The payroll tax of the year with no plan: one figure for one tax in one currency, else one for each. */
export const yearWithNoPlan = (f: Facts): unknown => { const all = places(f); return oneOrEach(Object.fromEntries(all.map((p) => [all.filter((q) => q.reg.id === p.reg.id).length > 1 ? `${p.reg.id} ${p.currency}` : p.reg.id, rounded(total(p.pay, (x) => taxOn(p.reg, x)))]))); };
/** What a benefit saves when everybody is given it up to its limit in place of the same amount as pay on top of theirs. */
const savingOf = (f: Facts, b: Benefit): number => rounded(total(places(f).filter((p) => p.currency === b.amount.currency), (p) => total(p.pay, (x) => taxOn(p.reg, x + b.amount.value) - taxOn(p.reg, x))));

/** An election or claim on the calendar that the benefits hang on. */
const elections = (f: Facts): readonly Obligation[] => obligations(f).map((o) => o.value).filter((o) => o.kind === "election" && /benefit|payroll|wage|employ|exempt|credit/i.test(`${o.title} ${o.basis}`));
const dueDay = (f: Facts): string | undefined => elections(f).filter((o) => o.status === "upcoming").map((o) => o.due_date).toSorted()[0];

/** What stands in the way of a plan. Nothing does where no registration is active, because then there is nothing to plan. */
export const planLacks = (f: Facts): readonly string[] => nothingToPlan(f) ? [] : [
  ...(runsToPlanFrom(f).length ? [] : ["no pay run of this year or the last is completed"]), ...limitsNotWritten(f),
  ...active(f).filter((r) => r.rate_percent === undefined).map((r) => `the tax registration ${r.id} does not say its rate`),
  ...elections(f).filter((o) => o.status === "upcoming" && o.due_date < f.today).map((o) => `the date of the obligation "${o.title}" has passed, and nobody has said whether it was made`),
];

/** The figures a reason has to give: what the employer's tax came to, and the rate of each tax. */
const taxInWords = (f: Facts): readonly string[] => {
  const totals = runsToPlanFrom(f).map((r) => r.employer_tax_total), first = totals[0], known = totals.filter((t) => t !== undefined);
  const said = !first || known.length < totals.length || known.some((t) => t.currency !== first.currency) ? [] : [inWords(known.every((t) => t.value === first.value) ? first.value : total(known, (t) => t.value), first.currency)];
  return [...said, ...active(f).map((r) => `${r.rate_percent} percent`)];
};
/** The plan as it should be put to a person now. */
export const planToMake = (f: Facts): readonly Question[] => {
  if (nothingToPlan(f)) return [];
  const year = yearOf(f), id = `${PLAN}${year}`, standing = plans(f).find((p) => p.id === id), all = benefits(f), day = dueDay(f), runs = runsToPlanFrom(f), policies = benefitPolicies(f);
  const outcomes = all.map((b) => ({ id: b.id, projected: `${inWords(savingOf(f, b), b.amount.currency)} less employer payroll tax`, measure: "The payroll tax that would have been owed without it", by: `${year}-12-31` }));
  const limits = all.map((b) => inWords(b.amount.value, b.amount.currency)), costs = places(f).flatMap((p) => [inWords(total(p.pay, (x) => taxOn(p.reg, x)), p.currency), ...(p.reg.wage_base ? [inWords(p.reg.wage_base.amount.value, p.reg.wage_base.amount.currency)] : [])]);
  return [{
    id, ...(standing ? { standing } : {}), settled: { question: `Which lawful savings on ${active(f).map(taxName).join(" and ")} does the business use in ${year}?`, due: day === undefined ? undefined : `${day}T00:00:00Z`, outcomes },
    inputs: {
      savings: all.map((b, i) => ({ ...b, saves: outcomes[i]?.projected })), rules: policies.flatMap((p) => p.rules), taxes: active(f).map((r) => ({ name: taxName(r), jurisdiction: r.jurisdiction, rate_percent: r.rate_percent, wage_base: r.wage_base })),
      pay_runs: runs.map((r) => ({ file: fileOf(PayRun, r.id), period_start: r.period_start, period_end: r.period_end, employer_tax_total: r.employer_tax_total ?? "the run does not say" })), policies: policies.map((p) => fileOf(Policy, p.id)), must_say: [...taxInWords(f), ...limits],
    },
    held: { must: [...new Set([...taxInWords(f), ...limits])], may: [...outcomes.map((o) => o.projected), ...costs, ...runs.flatMap((r) => (r.employer_tax_total ? [inWords(r.employer_tax_total.value, r.employer_tax_total.currency)] : [])), ...(day === undefined ? [] : [day]), `${year}-12-31`] },
    cites: [...runs.map((r) => fileOf(PayRun, r.id)), ...policies.map((p) => fileOf(Policy, p.id))],
    refuse: (d) => { const named = (d.candidates ?? []).map((c) => c.id).toSorted(), want = all.map((b) => b.id).toSorted(); return named.join() === want.join() ? null : `its candidates have to be exactly ${want.join(", ")}, one each`; },
  }];
};
/** An open plan whose date to answer by no longer follows from anything, without it. A model's answer can only add a field, so code takes this one away. */
export const planWithNoDate = (f: Facts): readonly Kept<DecisionRecord>[] => planToMake(f).flatMap((q) => {
  if (q.standing?.value.status !== "open" || q.standing.value.due === undefined || q.settled.due !== undefined) return [];
  const { due: _gone, ...rest } = q.standing.value;
  return [{ id: q.standing.id, value: rest }];
});

// 9.5.3.2: what the decided plan has saved, and a change where it lags.

type Outcome = NonNullable<DecisionRecord["outcomes"]>[number];
const HERE = "9.5.3.2";
const planYear = (d: DecisionRecord): number => Number(d.id.slice(PLAN.length, PLAN.length + 4));
/** The savings the person chose. A plan answered in words of its own is followed whole. */
const chosen = (d: DecisionRecord): readonly Outcome[] => { const all = d.outcomes ?? [], one = all.filter((o) => o.id === d.answer); return one.length ? one : all; };
/** The decided plans to follow: this year's, and last year's until each saving of it has a last figure. */
export const followedPlans = (f: Facts): readonly DecisionRecord[] => plans(f).map((p) => p.value).filter((d) => d.status === "decided" && chosen(d).length > 0
  && (planYear(d) === yearOf(f) || (planYear(d) === yearOf(f) - 1 && chosen(d).some((o) => (o.result ?? "pending") === "pending"))));
const aimOf = (o: Outcome): { readonly value: number; readonly currency: string } | null => { const m = /^(\d+(?:\.\d+)?) ([A-Z]{3})\b/.exec(o.projected); return m?.[1] !== undefined && m[2] !== undefined ? { value: Number(m[1]), currency: m[2] } : null; };

const runsOf = (f: Facts, d: DecisionRecord): readonly PayRun[] => completedRuns(f).filter((r) => inYear(r.pay_date, planYear(d)));
/** The returns that claimed a credit: the ones on the form its measure names, filed for the year of the plan. */
const claimsOf = (f: Facts, d: DecisionRecord, o: Outcome): readonly Filing[] => filings(f).map((x) => x.value)
  .filter((x) => x.status !== "void" && x.status !== "draft" && x.form !== undefined && (o.measure ?? "").toLowerCase().includes(x.form.toLowerCase()) && inYear(x.period_end ?? x.filed_on ?? x.due, planYear(d)));
const benefitOf = (f: Facts, o: Outcome): Benefit | undefined => benefits(f).find((b) => b.id === o.id);
const isCredit = (o: Outcome): boolean => /\b(credit|claimed?|form|return)\b/i.test(o.measure ?? "");
const given = (r: PayRun, code: string): number => total(itemsOf(r).filter((i) => i.kind === "earning" && i.code === code), (i) => i.amount.value);
/** What one run would have owed on a benefit had it been taxed pay, at the rate the run paid on the rest. */
const savedBy = (f: Facts, r: PayRun, code: string): number => {
  const taxed = total(itemsOf(r).filter((i) => i.kind === "earning" && !benefits(f).some((b) => b.id === i.code)), (i) => i.amount.value);
  return taxed > 0 ? given(r, code) * (r.employer_tax_total?.value ?? 0) / taxed : 0;
};

export const followLacks = (f: Facts): readonly string[] => {
  const followed = followedPlans(f);
  if (!followed.length) return ["no payroll tax plan for this year has been decided by a decision record"];
  const outcomes = followed.flatMap((d) => chosen(d).map((o) => ({ d, o }))), runs = followed.flatMap((d) => runsOf(f, d));
  return [
    ...outcomes.filter(({ o }) => aimOf(o) === null).map(({ d, o }) => `the decision record ${d.id} does not say how much ${o.id} was to save`),
    ...(outcomes.some(({ o }) => !benefitOf(f, o) && !isCredit(o)) ? limitsNotWritten(f).concat(outcomes.filter(({ o }) => !benefitOf(f, o) && !isCredit(o)).map(({ o }) => `no approved policy gives the yearly limit of ${o.id}`)) : []),
    ...runs.flatMap((r) => [...(itemsOf(r).some((i) => i.kind === "earning" && i.code === undefined) ? [`a line of the pay run ${r.id} has no payroll code`] : []), ...(r.employer_tax_total ? [] : [`the pay run ${r.id} gives no total for employer tax`])]),
    ...outcomes.flatMap(({ d, o }) => (benefitOf(f, o) ? [] : claimsOf(f, d, o).filter((x) => x.amount === undefined).map((x) => `the filing ${x.id} does not say how much was claimed`))),
  ];
};

type Read = { readonly outcome: Outcome; readonly saved: number; readonly aim: number; readonly currency: string; readonly benefit: Benefit | undefined };
/** One saving read against the plan: what it brought, and whether that is enough by its date. */
const readSaving = (f: Facts, d: DecisionRecord, o: Outcome): Read => {
  const benefit = benefitOf(f, o), aim = aimOf(o), runs = runsOf(f, d), claims = claimsOf(f, d, o), over = (o.by ?? `${planYear(d)}-12-31`) < f.today;
  const saved = rounded(benefit ? total(runs, (r) => savedBy(f, r, benefit.id)) : total(claims, (x) => x.amount?.value ?? 0)), value = aim?.value ?? 0, currency = aim?.currency ?? "";
  const evidence = (benefit ? runs.map((r) => `pay-run/${r.id}`) : claims.map((x) => `filing/${x.id}`)).toSorted();
  return { benefit, saved, aim: value, currency, outcome: { ...o, actual: inWords(saved, currency), result: saved >= value && value > 0 ? "met" : !over ? "pending" : saved > 0 ? "partly" : "missed", recorded_by: HERE, recorded_at: `${f.today}T00:00:00Z`, evidence } };
};
const readings = (f: Facts, d: DecisionRecord): readonly Read[] => chosen(d).map((o) => readSaving(f, d, o));
/** Whether a figure says what is there already, on whatever day it was read. */
const sameReading = (was: Outcome, now: Outcome): boolean => was.actual === now.actual && was.result === now.result && (was.evidence ?? []).join() === (now.evidence ?? []).join();
/** The benefits that have saved less than the part of the year that has passed calls for. Only this year can still be changed. */
const lagging = (f: Facts, d: DecisionRecord): readonly (Read & { readonly benefit: Benefit })[] => planYear(d) !== yearOf(f) ? [] :
  readings(f, d).flatMap((r) => (r.benefit && r.saved < r.aim * monthsInto(f.today) / 12 ? [{ ...r, benefit: r.benefit }] : []));

/** Each decided plan with what its savings have brought so far. A figure a person wrote themselves is left, and so is a proposal of theirs; ours goes once nothing lags. */
export const followed = (f: Facts, d: DecisionRecord): DecisionRecord => {
  const read = new Map(readings(f, d).map((r) => [r.outcome.id, r.outcome])), { proposed, ...rest } = d;
  const outcomes = (d.outcomes ?? []).map((o) => { const now = read.get(o.id); return !now || (o.recorded_by !== undefined && o.recorded_by !== HERE) || sameReading(o, now) ? o : now; });
  return { ...rest, outcomes, ...(proposed && (lagging(f, d).length || !isOurs(proposed)) ? { proposed } : {}) };
};
type Proposed = NonNullable<DecisionRecord["proposed"]>;
const isOurs = (p: Proposed): boolean => p.drafted_by["kind"] === "agent";
/** What a proposed change has to say, for each benefit that lags: what it saved, what the plan counts on, and its limit. */
const heldProposal = (f: Facts, d: DecisionRecord): Held => {
  const late = lagging(f, d), left = Math.max(1, 12 - Math.floor(monthsInto(f.today)));
  const monthly = (r: Read & { readonly benefit: Benefit }): readonly number[] => {
    const each = Object.values(limitUsed(f, d)[r.benefit.id] ?? {}), runs = runsOf(f, d), gifts = runs.flatMap((x) => itemsOf(x).filter((i) => i.code === r.benefit.id).map((i) => i.amount.value));
    return [r.benefit.amount.value / 12, ...gifts, ...each, ...each.flatMap((used) => [r.benefit.amount.value - used, (r.benefit.amount.value - used) / left])];
  };
  return { must: late.flatMap((r) => [`saved ${inWords(r.saved, r.currency)}`, inWords(r.aim, r.currency), inWords(r.benefit.amount.value, r.benefit.amount.currency)]), may: late.flatMap((r) => monthly(r).map((n) => inWords(n, r.currency))) };
};
/** What is wrong with a proposed change, or null. */
export const proposalFault = (f: Facts, d: DecisionRecord, answer: string): string | null => wrongWith(answer, heldProposal(f, d));
/** The plans that lag and have no proposal that says what the records say now. */
export const plansToMend = (f: Facts): readonly { readonly plan: DecisionRecord; readonly inputs: Readonly<Record<string, unknown>> }[] => followedPlans(f)
  .filter((d) => lagging(f, d).length > 0 && (!d.proposed || (isOurs(d.proposed) && proposalFault(f, d, d.proposed.answer) !== null)))
  .map((d) => ({ plan: d, inputs: {
    "what was decided": d.answer, "must say": heldProposal(f, d).must, "may also say": heldProposal(f, d).may,
    "what lags": lagging(f, d).map((r) => ({ benefit: r.benefit.name, basis: r.benefit.basis, "yearly limit for each person": inWords(r.benefit.amount.value, r.benefit.amount.currency), "a twelfth of the limit": inWords(r.benefit.amount.value / 12, r.currency), "the plan counts on": r.outcome.projected, "saved so far": inWords(r.saved, r.currency), "given to each person so far": limitUsed(f, d)[r.benefit.id] ?? {}, "given in the last pay run": runsOf(f, d).at(-1)?.lines.map((l) => ({ person: l.person, amount: total((l.items ?? []).filter((i) => i.code === r.benefit.id), (i) => i.amount.value) })) ?? [] })),
  } }));

/** How much of each benefit's yearly limit each person has been given. */
const limitUsed = (f: Facts, d: DecisionRecord): Readonly<Record<string, Readonly<Record<string, number>>>> => Object.fromEntries(readings(f, d).flatMap((r) => {
  const code = r.benefit?.id;
  if (code === undefined) return [];
  const lines = runsOf(f, d).flatMap((x) => x.lines).map((l) => ({ person: l.person, value: total((l.items ?? []).filter((i) => i.kind === "earning" && i.code === code), (i) => i.amount.value) })).filter((l) => l.value > 0);
  return [[code, Object.fromEntries([...new Set(lines.map((l) => l.person))].map((p) => [p, rounded(total(lines.filter((l) => l.person === p), (l) => l.value))]))]];
}));
const thisYears = (f: Facts): readonly DecisionRecord[] => followedPlans(f).toSorted((a, b) => planYear(b) - planYear(a)).slice(0, 1);
export const limitsUsed = (f: Facts): Readonly<Record<string, unknown>> | null => { const all = thisYears(f).map((d) => limitUsed(f, d))[0] ?? {}; return Object.keys(all).length ? all : null; };
export const creditLeft = (f: Facts): Readonly<Record<string, number>> | null => {
  const all = thisYears(f).flatMap((d) => readings(f, d).filter((r) => !r.benefit).map((r) => [r.outcome.id, rounded(Math.max(0, r.aim - r.saved))] as const));
  return all.length ? Object.fromEntries(all) : null;
};
/** People who were given more of a benefit than its limit, which the law then counts as taxed pay. */
export const overLimit = (f: Facts): readonly string[] => Object.entries(thisYears(f).map((d) => limitUsed(f, d))[0] ?? {}).flatMap(([id, each]) => { const most = benefits(f).find((b) => b.id === id)?.amount.value ?? Infinity; return Object.entries(each).filter(([, n]) => n > most).map(([who]) => `${who} was given more ${id} than its yearly limit, and the rest is taxed pay`); });
/** Runs of the plan's year still to be completed, which the figures leave out. */
export const runsStillComing = (f: Facts): readonly string[] => allRuns(f).filter((r) => isComing(r) && r.pay_date <= f.today).map((r) => `the pay run ${r.id} is not completed yet`);
