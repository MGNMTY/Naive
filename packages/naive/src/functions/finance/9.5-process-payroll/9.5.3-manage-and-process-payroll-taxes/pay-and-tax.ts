// What the pay runs of a business say about payroll tax: which run counts for which registration, what tax it brought,
// and which stretch of the year it covers. The tax plan, the yearly statements and the returns all read it from here.
import type { Facts } from "../../../../engine/program/program.ts";
import { PayRun } from "../../../../records/types/pay-run.record.ts";
import { TaxRegistration } from "../../../../records/types/tax-registration.record.ts";
import { rounded, total } from "../../figures-and-words.ts";
import { readerOf } from "../../records-of-a-run.ts";

export type Item = NonNullable<PayRun["lines"][number]["items"]>[number];

const payRuns = readerOf(PayRun), registrations = readerOf(TaxRegistration);
export const allRuns = (f: Facts): readonly PayRun[] => payRuns(f).map((r) => r.value).toSorted((a, b) => a.pay_date.localeCompare(b.pay_date) || a.id.localeCompare(b.id));
export const completedRuns = (f: Facts): readonly PayRun[] => allRuns(f).filter((r) => r.status === "completed");
/** A run somebody still has to finish. */
export const isComing = (r: PayRun): boolean => r.status === undefined || r.status === "planned" || r.status === "approved" || r.status === "running";
export const inYear = (day: string, year: number): boolean => day.slice(0, 4) === String(year);
export const itemsOf = (r: PayRun): readonly Item[] => r.lines.flatMap((l) => l.items ?? []);

/** Every registration of the business as an employer, whatever its state. */
export const payrollRegistrations = (f: Facts): readonly TaxRegistration[] => registrations(f).map((r) => r.value).filter((r) => r.tax_scheme === "payroll");
export const taxName = (r: TaxRegistration): string => r.scheme_name ?? `${r.jurisdiction} payroll tax`;
/** Whether a run is filed under a registration. A run that names none counts for every one, because nothing on it says otherwise. */
export const countsFor = (r: PayRun, reg: TaxRegistration): boolean => {
  const named = new Set([r.tax_registration, ...itemsOf(r).map((i) => i.tax_registration)].filter((x) => x !== undefined));
  return named.size === 0 || named.has(reg.id);
};
/** The employer's own tax of a run for one registration, or null when the run does not say. `only` is set where the business has no other registration as an employer. */
export const employerTax = (r: PayRun, reg: TaxRegistration, only: boolean): number | null => {
  const own = itemsOf(r).filter((i) => i.kind === "employer-tax" && (i.tax_registration === reg.id || (only && i.tax_registration === undefined)));
  if (own.length) return total(own, (i) => i.amount.value);
  return (only || r.tax_registration === reg.id) && r.employer_tax_total ? r.employer_tax_total.value : null;
};

/** Where a day stands in its year, counted in months: 0 on 1 January and 2 on 1 March, whatever the length of the month. */
export const monthsInto = (day: string): number => {
  const [y = 0, m = 1, d = 1] = day.split("-").map(Number);
  return m - 1 + (d - 1) / new Date(Date.UTC(y, m, 0)).getUTCDate();
};
export const dayAfter = (day: string, by = 1): string => new Date(Date.parse(`${day.slice(0, 10)}T00:00:00Z`) + by * 86_400_000).toISOString().slice(0, 10);
/** The months between two days, the last one counted whole. A day in the next year counts past 12. */
const monthsBetween = (first: string, last: string): number => { const end = dayAfter(last); return monthsInto(end) + 12 * (Number(end.slice(0, 4)) - Number(first.slice(0, 4))) - monthsInto(first); };

/**
 * What each person will have earned by the end of a year: what the runs paid them, and the same each month until the year
 * ends. Runs of an earlier year stand in for a year nobody has been paid in yet. Somebody the last month left out has gone.
 */
export const yearlyPay = (runs: readonly PayRun[], year: number): ReadonlyMap<string, number> => {
  const newest = runs.map((r) => r.period_end).toSorted().at(-1) ?? "", people = [...new Set(runs.flatMap((r) => r.lines.map((l) => l.person)))];
  return new Map(people.map((person) => {
    const own = runs.filter((r) => r.lines.some((l) => l.person === person)), first = own.map((r) => r.period_start).toSorted()[0] ?? newest, last = own.map((r) => r.period_end).toSorted().at(-1) ?? newest;
    const paid = total(own.flatMap((r) => r.lines.filter((l) => l.person === person)), (l) => l.gross.value), months = Math.max(monthsBetween(first, last), 1 / 31), monthly = last < dayAfter(newest, -31) ? 0 : paid / months;
    return [person, rounded(inYear(last, year) ? paid + monthly * Math.max(0, 12 - monthsBetween(`${year}-01-01`, last)) : monthly * 12)];
  }));
};
