// How Taxes (9.9) reads the business: which country it is at home in, which duty belongs to a registration, which period a
// return is for, the tax the books hold and the tax strategy a person chose. Each record says a part of it, and none says
// all, so where two readings are possible the answer is null and the activity asks.
import { filesOf } from "../../../engine/program/acts.ts";
import type { Facts } from "../../../engine/program/program.ts";
import { addDays } from "../../../platform/clock.ts";
import type { RecordHandle } from "../../../records/record-type.ts";
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import type { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import type { Payment } from "../../../records/types/payment.record.ts";
import { TaxRegistration } from "../../../records/types/tax-registration.record.ts";
import { rounded } from "../figures-and-words.ts";
import { addMonths } from "../findings.ts";
import { todayOf, valuesOf } from "../records-of-a-run.ts";

/** Where a record is kept, as a decision cites it. */
export const refOf = (type: RecordHandle, id: string): string => (filesOf(type)[0] ?? `${type.id}/*`).replace("*", id);
/** A bill or an entry that counts: a draft is not in the books yet, and a void one is out of them. */
export const isBooked = (r: { readonly status?: string }): boolean => r.status !== "draft" && r.status !== "void";
export const byId = (a: { readonly id: string }, b: { readonly id: string }): number => a.id.localeCompare(b.id);

/** Taxes on what is sold. */
export const isSalesTax = (r: TaxRegistration): boolean => ["vat", "gst", "sales-and-use", "excise"].includes(r.tax_scheme);
export const isProfitTax = (r: TaxRegistration): boolean => r.tax_scheme === "corporate-income";
/** What the authority calls the tax, or its scheme in words. */
export const nameOfTax = (r: TaxRegistration): string => r.scheme_name ?? `${r.tax_scheme.replaceAll("-", " ")} tax`;
export const countryOf = (r: TaxRegistration): string => r.jurisdiction.split("-")[0] ?? r.jurisdiction;
/** The country the business is at home in: where it was formed, or the only one it is registered in. Null when the registrations do not settle it. */
export const homeOf = (regs: readonly TaxRegistration[]): string | null => {
  const formed = new Set(regs.filter((r) => r.nexus?.some((n) => n.kind === "incorporation")).map(countryOf)), found = formed.size ? formed : new Set(regs.map(countryOf));
  return found.size === 1 ? [...found][0] ?? null : null;
};

/** The duties that are about tax. */
export const taxDuties = (f: Facts): readonly Obligation[] => valuesOf(f, Obligation).filter((o) => o.kind === "tax");
/** A duty whose date has passed while nobody said whether it was met. */
export const isUnanswered = (f: Facts, o: Obligation): boolean => o.status === "upcoming" && o.due_date < todayOf(f);
export const askAbout = (o: Obligation): string => `whether the obligation ${o.id}, due on ${o.due_date}, was met, and its next date`;
/**
 * The duty a registration brings: the one it names, else the one duty no other registration names that has the tax in its
 * title, or the only one there is when both come round as often.
 */
const dutyOf = (f: Facts, r: TaxRegistration): Obligation | undefined => {
  const all = taxDuties(f), regs = valuesOf(f, TaxRegistration);
  if (r.obligation) return all.find((o) => o.id === r.obligation);
  const free = all.filter((o) => !regs.some((x) => x.obligation === o.id)), titled = free.filter((o) => o.title.toLowerCase().includes(nameOfTax(r).toLowerCase()));
  if (titled.length) return titled.length === 1 ? titled[0] : titled.find((o) => o.due_date === r.next_due);
  const [only] = free, alone = free.length === 1 && regs.filter((x) => !x.obligation).length === 1;
  return alone && only && (!r.filing_frequency || r.filing_frequency === "on-event" || only.recurrence === r.filing_frequency) ? only : undefined;
};
/** When a registration's next return is due and with whom, that none is, or what is still to be asked. */
export type Due = { readonly due: string; readonly duty?: Obligation } | { readonly none: true } | { readonly lacks: string };
export const dueOf = (f: Facts, r: TaxRegistration): Due => {
  const duty = dutyOf(f, r);
  if (duty) return duty.status === "not-applicable" || duty.status === "met" ? { none: true } : isUnanswered(f, duty) ? { lacks: askAbout(duty) } : { due: duty.due_date, duty };
  if (!r.next_due) return { lacks: `the day the next return for the tax registration ${r.id} is due` };
  return r.next_due < todayOf(f) ? { lacks: `whether the return for the tax registration ${r.id}, due on ${r.next_due}, was filed, and its next date` } : { due: r.next_due };
};

/** A stretch of time a return is for, with the words the books use for it. */
export interface Period { readonly name: string; readonly start: string; readonly end: string }
const MONTHS = { monthly: 1, quarterly: 3, annual: 12 } as const;
export type Often = keyof typeof MONTHS;
export const isOften = (s: string | undefined): s is Often => s !== undefined && s in MONTHS;
export const monthsIn = (often: Often): number => MONTHS[often];
/** The last whole month, quarter or year that ended before a day. */
export const periodBefore = (often: Often, day: string): Period => {
  const months = MONTHS[often], year = Number(day.slice(0, 4)), part = Math.floor((Number(day.slice(5, 7)) - 1) / months), start = addMonths(addMonths(`${year}-01-01`, part * months), -months);
  const y = start.slice(0, 4), name = often === "annual" ? y : often === "monthly" ? start.slice(0, 7) : `${y}-Q${(Number(start.slice(5, 7)) + 2) / 3}`;
  return { name, start, end: addDays(addMonths(start, months), -1) };
};
export const isIn = (p: Period, day: string): boolean => day >= p.start && day <= p.end;
/** The day that says which period an entry belongs to: the first day of the period it was booked in, when that says a month or a quarter. */
const dayOfEntry = (e: JournalEntry): string => {
  const [, y = "", q, m] = /^(\d{4})-(?:Q([1-4])|(\d\d))$/.exec(e.period ?? "") ?? [];
  return y ? `${y}-${m ?? String((Number(q) - 1) * 3 + 1).padStart(2, "0")}-01` : e.entry_date;
};
export const isEntryIn = (p: Period, e: JournalEntry): boolean => isBooked(e) && (e.period === p.name || isIn(p, dayOfEntry(e)));

type Line = JournalEntry["lines"][number];
export interface Money { readonly value: number; readonly currency: string }
const wordsOf = (l: Line): readonly string[] => l.account.toLowerCase().split(/[^a-z0-9]+/);
const has = (words: readonly string[], ...any: readonly string[]): boolean => any.some((w) => words.includes(w));
/** An account for tax a customer or a payer kept back and paid for the business. */
export const isHeldBack = (l: Line): boolean => { const w = wordsOf(l); return has(w, "tax") && has(w, "held", "withheld", "withholding"); };
/** An account for the tax on what is sold, by the words of its name. */
const isSalesTaxAccount = (l: Line): boolean => { const w = wordsOf(l); return has(w, "tax", "vat", "gst") && !has(w, "held", "withheld", "withholding", "income", "payroll", "deferred", "property"); };
/** The tax an entry books on what is sold. A debit takes tax out only where the entry puts another right, because paying the tax is a debit as well. */
export const taxLines = (e: JournalEntry): readonly { readonly account: string; readonly tax: Money }[] => e.lines.filter(isSalesTaxAccount).flatMap((l) => {
  const { credit, debit } = l;
  return credit ? [{ account: l.account, tax: credit }] : debit && (e.reverses || e.adjustment_kind) ? [{ account: l.account, tax: { ...debit, value: -debit.value } }] : [];
});
/** The registration a tax account belongs to, by its name, or the only one. */
export const ownerOf = (account: string, regs: readonly TaxRegistration[]): TaxRegistration | undefined =>
  regs.filter((r) => account.includes(r.id)).toSorted((a, b) => b.id.length - a.id.length)[0] ?? (regs.length === 1 ? regs[0] : undefined);
export const sum = (ns: readonly number[]): number => rounded(ns.reduce((a, b) => a + b, 0));

/** An outgoing payment that says nothing about what it was for, so it may be tax. */
export const saysNothing = (p: Payment): boolean => p.status === "fulfilled" && p.direction === "outgoing" && !p.tax_period && !p.invoice && !p.spend && !p.counterparty && !p.remittance_information && !p.journal_entry;
/** What the bank shows was paid towards a tax and a period. Money that came back is not paid. */
export const paidFor = (payments: readonly Payment[], registration: string | undefined, p: Period): readonly Money[] => payments
  .filter((x) => x.status === "fulfilled" && !x.returned && x.tax_period && isIn(p, x.tax_period.period_end) && (registration === undefined || x.tax_period.tax_registration === registration))
  .map((x) => ({ ...x.amount, value: x.direction === "incoming" ? -x.amount.value : x.amount.value }));

/** What the business chose about tax, in the words the choice was put in. */
export interface Strategy { readonly id: string; readonly question: string; readonly answer: string }
export const strategyOf = (f: Facts): Strategy | null => {
  const last = valuesOf(f, DecisionRecord).filter((d) => d.id.startsWith("tax-strategy-") && d.status === "decided").toSorted((a, b) => b.id.localeCompare(a.id))[0];
  return last?.answer ? { id: last.id, question: last.question, answer: last.candidates?.find((c) => c.id === last.answer)?.label ?? last.answer } : null;
};
export const NO_STRATEGY = "a decision record that says how the business deals with tax, answered by a person";
