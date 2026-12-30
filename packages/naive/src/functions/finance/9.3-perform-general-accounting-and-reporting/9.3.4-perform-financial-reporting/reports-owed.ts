// What the reports to authorities and owners share (9.3.4.6 and 9.3.4.7): the agreed statements by the period they cover,
// the duties to report, and which period each duty is about.
import type { Facts } from "../../../../engine/program/program.ts";
import { Filing } from "../../../../records/types/filing.record.ts";
import { FinancialStatement } from "../../../../records/types/financial-statement.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import type { Want } from "../../asks-for-records.ts";
import { kept, type Kept } from "../../records-of-a-run.ts";

type Duty = Kept<Obligation>;
/** The agreed statements that cover the same days. A report is made from all of them together. */
export interface Period { readonly start: string; readonly end: string; readonly statements: readonly Kept<FinancialStatement>[] }
const monthsIn = ({ start, end }: Period): number => (Number(end.slice(0, 4)) - Number(start.slice(0, 4))) * 12 + Number(end.slice(5, 7)) - Number(start.slice(5, 7)) + 1;
/** The newest first. A statement kept for the managers alone goes to nobody outside. */
const periods = (f: Facts): readonly Period[] => {
  const agreed = kept(f, FinancialStatement).filter((s) => s.value.status === "approved" && s.value.view !== "management" && s.value.period_end < f.today);
  const spans = [...new Set(agreed.map((s) => `${s.value.period_start} ${s.value.period_end}`))];
  return spans.map((span) => { const [start = "", end = ""] = span.split(" "); return { start, end, statements: agreed.filter((s) => s.value.period_start === start && s.value.period_end === end) }; }).toSorted((a, b) => b.end.localeCompare(a.end) || a.start.localeCompare(b.start));
};
const MONTHS = { monthly: 1, quarterly: 3, annual: 12 } as const;
/** The newest period as long as the duty comes round. A duty that comes once is about the newest there is. */
const periodOf = (f: Facts, duty: Duty): Period | undefined => { const every = duty.value.recurrence; return periods(f).find((p) => every === "once" || monthsIn(p) === MONTHS[every]); };
/** The newest quarter or year, which is what the owners are told about. */
export const forTheOwners = (f: Facts): Period | undefined => periods(f).find((p) => monthsIn(p) >= MONTHS.quarterly);

/** Every duty to report that is still to come. A tax return and a form that is drawn from no statement are other activities' work. */
export const dutiesToReport = (f: Facts): readonly Duty[] => kept(f, Obligation).filter((o) => o.value.kind === "report" && o.value.status === "upcoming");
export interface Owed { readonly duty: Duty; readonly period: Period }
export const reportsOwed = (f: Facts): readonly Owed[] => dutiesToReport(f).flatMap((duty) => { const period = periodOf(f, duty); return period ? [{ duty, period }] : []; });
export const pastDuties = (f: Facts): readonly string[] => dutiesToReport(f).filter((o) => o.value.due_date < f.today).map((o) => `the next date of obligation ${o.id}, because ${o.value.due_date} has passed`);

/** A filing is asked for once for each period, because the duty comes round again and the next one is a new thing to sign. */
export const filingOf = ({ duty, period }: Owed): Omit<Want, "about"> => ({ type: Filing, subject: { type: Obligation, id: duty.id }, due: period.end, basis: [duty.id, ...period.statements.map((s) => s.id)] });
/** Whether what an open request rested on no longer stands: every statement was taken back, or the duty does not bind or was met. */
export const hasFallen = (r: Kept<Request>, f: Facts): boolean => {
  const rests = <T>(all: readonly Kept<T>[]) => all.filter((x) => r.value.basis?.includes(x.id)), statements = rests(kept(f, FinancialStatement));
  return statements.length > 0 && statements.every((s) => s.value.status !== "approved") || rests(kept(f, Obligation)).some((o) => o.value.status === "not-applicable" || o.value.status === "met");
};
/** How far each figure of a statement moved from the period before it. A figure with nothing to compare is left out. */
export const movesOf = (figures: FinancialStatement["figures"], gap: (_now: number, _then: number) => unknown): Readonly<Record<string, unknown>> =>
  Object.fromEntries(figures.flatMap((x) => x.prior_amount ? [[x.line, gap(x.amount.value, x.prior_amount.value)]] : []));
