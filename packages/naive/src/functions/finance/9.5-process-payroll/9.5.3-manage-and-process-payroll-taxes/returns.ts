// Payroll tax as the outside sees it: the figures of each person's yearly statement, and the return each registration owes
// for the period that ended last. Both are read from the completed pay runs.
import type { Facts } from "../../../../engine/program/program.ts";
import { Filing } from "../../../../records/types/filing.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { PayRun } from "../../../../records/types/pay-run.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { TaxRegistration } from "../../../../records/types/tax-registration.record.ts";
import { inWords, rounded, total } from "../../figures-and-words.ts";
import { groupedBy, readerOf, sortedBy, type Sorted } from "../../records-of-a-run.ts";
import type { Asking, Want } from "../../asks-for-records.ts";
import { allRuns, completedRuns, countsFor, employerTax, inYear, isComing, itemsOf, payrollRegistrations, taxName, type Item } from "./pay-and-tax.ts";

const lists = readerOf(People), obligations = readerOf(Obligation), payments = readerOf(Payment);
const duties = (f: Facts): readonly Obligation[] => obligations(f).map((o) => o.value);
/** A date on the calendar that has gone by with nobody saying whether the duty was met. */
const isForgotten = (f: Facts, o: Obligation): boolean => o.status === "upcoming" && o.due_date < f.today;

// 9.5.3.4: last year's statements.

const lastYear = (f: Facts): number => Number(f.today.slice(0, 4)) - 1;
const runsOfLastYear = (f: Facts): readonly PayRun[] => completedRuns(f).filter((r) => inYear(r.pay_date, lastYear(f)));
/** What a statement cannot go without. Every person needs one, so one poor line holds them all. */
export const statementsLack = (f: Facts): readonly string[] => {
  const people = lists(f).flatMap((l) => l.value.people), runs = runsOfLastYear(f), paid = new Set(runs.flatMap((r) => r.lines.map((l) => l.person))), regs = payrollRegistrations(f);
  return [
    ...allRuns(f).filter((r) => isComing(r) && inYear(r.pay_date, lastYear(f))).map((r) => `the pay run ${r.id} of last year is not completed yet`),
    ...runs.flatMap((r) => r.lines.flatMap((l) => (l.items?.length && l.items.every((i) => i.kind !== "earning" || i.taxable_for !== undefined) ? [] : [`the pay run ${r.id} does not say which taxes count the pay of ${l.person}`]))),
    ...[...paid].filter((p) => new Set(runs.filter((r) => r.lines.some((l) => l.person === p)).map((r) => r.currency)).size > 1).map((p) => `the pay runs of ${p} are in more than one currency, and a statement is in one`),
    ...(people.length ? [] : ["the people list names nobody"]), ...people.filter((p) => paid.has(p.id) && !/\S\s+\S/.test(p.name)).map((p) => `the people list has only one name for ${p.id}`),
    ...(regs.length ? [] : ["no tax registration as an employer is recorded"]), ...regs.filter((r) => !r.registration_name || !r.company_id).map((r) => `the tax registration ${r.id} does not give the ${r.company_id ? "name" : "number"} the authority holds`),
    ...duties(f).filter((o) => /statement/i.test(o.title) && /tax|pay|wage|employ/i.test(`${o.title} ${o.basis}`) && isForgotten(f, o)).map((o) => `the date of the obligation "${o.title}" has passed, and nobody has said whether it was met`),
  ];
};
type Statement = { readonly counts: Readonly<Record<string, number>>; readonly held: Readonly<Record<string, number>>; readonly reported: Readonly<Record<string, number>> };
const sums = (all: readonly (readonly [string, number])[]): Readonly<Record<string, number>> => Object.fromEntries([...groupedBy(all, ([k]) => k)].map(([k, xs]) => [k, rounded(total(xs, ([, n]) => n))]));
const nameOf = (i: Item): string => i.code ?? i.description;
/** Each person's figures for last year: the pay each tax counts, the tax held back, and what is only reported. */
export const statements = (f: Facts): Readonly<Record<string, Statement>> => Object.fromEntries([...groupedBy(runsOfLastYear(f).flatMap((r) => r.lines), (l) => l.person)].map(([person, lines]) => {
  const items = lines.flatMap((l) => l.items ?? []), deductions = items.filter((i) => i.kind === "deduction"), value = (i: Item): readonly [string, number] => [nameOf(i), i.amount.value];
  return [person, {
    counts: sums(items.filter((i) => i.kind === "earning" || i.kind === "deduction").flatMap((i) => (i.taxable_for ?? []).map((t) => [t, i.kind === "earning" ? i.amount.value : -i.amount.value] as const))),
    held: sums(deductions.filter((i) => i.tax_registration !== undefined).map(value)),
    reported: sums([...deductions.filter((i) => i.tax_registration === undefined), ...items.filter((i) => i.kind === "earning" && i.non_cash)].map(value)),
  }];
}));

// 9.5.3.5: the return of the period that ended last.

type Period = { readonly start: string; readonly end: string; /** The last day of the whole period, for one cut short when the registration ended. */ readonly whole: string };
const MONTHS = { monthly: 1, quarterly: 3, annual: 12 } as const;
const dayOf = (year: number, month: number, day: number): string => new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);
/** The last period that is over for a registration, or null when none is. Its last one ends the day the registration did. */
const lastPeriod = (f: Facts, reg: TaxRegistration): Period | null => {
  if (reg.filing_frequency === undefined || reg.filing_frequency === "on-event") return null;
  const length = MONTHS[reg.filing_frequency], [year = 0, month = 1] = f.today.split("-").map(Number), index = Math.floor((month - 1) / length), ended = reg.deregistered_on;
  const at = (n: number): Period => { const whole = dayOf(year, (n + 1) * length, 0); return { start: dayOf(year, n * length, 1), whole, end: ended !== undefined && ended < whole ? ended : whole }; };
  const now = at(index), p = now.start <= now.end && now.end < f.today ? now : at(index - 1);
  return p.end < p.start || (reg.registered_on !== undefined && reg.registered_on > p.end) ? null : p;
};
/** The duty on the calendar that is this return: the one the registration names, else the authority's own about payroll. */
const dutyOf = (f: Facts, reg: TaxRegistration): Obligation | undefined => duties(f).find((o) => o.id === reg.obligation)
  ?? duties(f).find((o) => o.authority === reg.authority && (o.kind === "filing" || o.kind === "tax" || o.kind === "report") && /payroll|employ|wage|withh/i.test(`${o.title} ${o.basis}`) && !/statement/i.test(o.title));
const slug = (words: string): string => words.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
const isTaxHeld = (i: Item): boolean => i.kind === "deduction" && /\btax\b|withh|social security|medicare|unemployment/i.test(`${i.code ?? ""} ${i.description}`.replaceAll("-", " "));

export type Return = { readonly reg: TaxRegistration; readonly period: Period; readonly runs: readonly PayRun[]; readonly duty: Obligation | undefined; readonly currency: string };
const returnsOf = (f: Facts): readonly Return[] => payrollRegistrations(f).flatMap((reg) => {
  const period = lastPeriod(f, reg), mine = allRuns(f).filter((r) => countsFor(r, reg)), runs = period ? completedRuns(f).filter((r) => countsFor(r, reg) && r.pay_date >= period.start && r.pay_date <= period.end) : [];
  return [{ reg, period: period ?? { start: "", end: "", whole: "" }, runs, duty: dutyOf(f, reg), currency: (runs.at(-1) ?? mine.at(-1))?.currency ?? "" }];
});
const onlyOne = (f: Facts): boolean => payrollRegistrations(f).length === 1;
const dueOf = (r: Return): string | undefined => (r.duty?.status === "upcoming" ? r.duty.due_date : r.reg.next_due ?? r.duty?.due_date);
const returnLacks = (f: Facts, r: Return): readonly string[] => {
  const { reg, period, duty } = r, name = `the tax registration ${reg.id}`;
  if (reg.filing_frequency === undefined) return [`${name} does not say how often a return is due`];
  if (duty?.status === "not-applicable") return [`the obligation "${duty.title}" does not apply, so no return is due`];
  if (period.start === "") return [`${name} has no period that is over yet`];
  return [
    ...(["company_id", "authority"] as const).filter((k) => reg[k] === undefined).map((k) => `${name} does not give the ${k === "authority" ? "authority" : "number"} it files with`),
    ...(duty && isForgotten(f, duty) ? [`the date of the obligation "${duty.title}" has passed, and nobody has said whether that return was filed`] : dueOf(r) === undefined ? [`${name} does not say when the return is due`] : []),
    ...allRuns(f).filter((x) => isComing(x) && countsFor(x, reg) && x.pay_date >= period.start && x.pay_date <= period.end).map((x) => `the pay run ${x.id} of the period is not completed yet`),
    ...r.runs.flatMap((x) => [...(itemsOf(x).some((i) => isTaxHeld(i) && i.tax_registration === undefined) ? [`a line of tax in the pay run ${x.id} does not say which registration it belongs to`] : []), ...(employerTax(x, reg, onlyOne(f)) === null ? [`the pay run ${x.id} does not say what employer tax it brought for ${reg.id}`] : [])]),
    ...(new Set(r.runs.map((x) => x.currency)).size > 1 ? [`the pay runs of the period for ${reg.id} are in more than one currency`] : []),
    ...payments(f).map((p) => p.value).filter((p) => p.tax_period === undefined && p.status === "fulfilled" && reg.authority !== undefined && slug(p.counterparty ?? "") === slug(reg.authority)).map((p) => `the payment ${p.id} to ${reg.authority} does not say which period it was for`),
  ];
};
export const returnsDue = (f: Facts): Sorted<Return> => sortedBy(returnsOf(f), (r) => returnLacks(f, r));

const taxOfRun = (f: Facts, r: Return, run: PayRun): number => (employerTax(run, r.reg, onlyOne(f)) ?? 0) + total(itemsOf(run).filter((i) => i.kind === "deduction" && i.tax_registration === r.reg.id), (i) => i.amount.value);
const taxOf = (f: Facts, r: Return): number => rounded(total(r.runs, (x) => taxOfRun(f, r, x)));
/** The request that a return be signed and filed. One already approved stands, unless the tax on it is no longer the tax of the period. */
export const returnWanted = (f: Facts, r: Return): Want => {
  const { reg, period, duty } = r, tail = `The tax for the period is ${inWords(taxOf(f, r), r.currency)}.`;
  const about = (which: string): string => `Sign and file ${which} ${taxName(reg)} return for ${period.start} to ${period.end} with ${reg.authority} under ${reg.company_id}, by ${dueOf(r)}. ${tail}`;
  return {
    type: Filing, subject: `${reg.id} ${period.start.slice(0, 7)}`, of: `tax-registration/${reg.id}`, basis: [...(duty ? [`obligation/${duty.id}`] : []), `tax-registration/${reg.id}`],
    about: about("the"), beside: about("a corrected"), news: (was) => (was.about.endsWith(tail) ? undefined : `corrected ${taxOf(f, r)}`),
  };
};
export const returnsWanted: Asking = { from: "9.5.3.5", types: [Filing], reads: [PayRun, Payment, TaxRegistration], mayRead: [Obligation], wants: (f) => returnsDue(f).ready.map((r) => returnWanted(f, r)) };
export const peoplePaid = (r: Return): number => new Set(r.runs.flatMap((x) => x.lines.map((l) => l.person))).size;
/** The tax of the period less what was paid towards it. A payment that came back is owed again, and a refund adds to what is owed. */
export const stillOwed = (f: Facts, r: Return): number => {
  const paid = payments(f).map((p) => p.value).filter((p) => p.status === "fulfilled" && !p.returned && p.amount.currency === r.currency && p.tax_period?.tax_registration === r.reg.id && p.tax_period.period_start >= r.period.start && p.tax_period.period_end <= r.period.whole);
  return rounded(taxOf(f, r) - total(paid, (p) => (p.direction === "incoming" ? -p.amount.value : p.amount.value)));
};
export const monthByMonth = (f: Facts, r: Return): Readonly<Record<string, number>> => Object.fromEntries([...groupedBy(r.runs, (x) => x.pay_date.slice(0, 7))].map(([m, runs]) => [m, rounded(total(runs, (x) => taxOfRun(f, r, x)))]));
