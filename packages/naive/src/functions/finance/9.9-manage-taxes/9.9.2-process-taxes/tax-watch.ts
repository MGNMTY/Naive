// Whether the returns were on time and match the books (9.9.2.6), and what a letter from a tax authority is answered with
// (9.9.2.7).
import { daysBetween } from "../../../../platform/clock.ts";
import type { Facts } from "../../../../engine/program/program.ts";
import { AuthorityNotice } from "../../../../records/types/authority-notice.record.ts";
import { Filing } from "../../../../records/types/filing.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { TaxRegistration } from "../../../../records/types/tax-registration.record.ts";
import { unsaid, type Want } from "../../asks-for-records.ts";
import { rounded } from "../../figures-and-words.ts";
import { addMonths, asking, type Finder, type Findings } from "../../findings.ts";
import { todayOf, valuesOf } from "../../records-of-a-run.ts";
import { byId, isBooked, isEntryIn, isOften, isSalesTax, monthsIn, ownerOf, paidFor, saysNothing, sum, taxDuties, taxLines, type Period } from "../tax-records.ts";

const nothing: Findings = { wants: [], lacks: [], figures: {} };

const isTaxFiling = (x: Filing, duties: readonly Obligation[]): boolean => isBooked(x) && (x.kind === "tax-return" || x.kind === "payroll-tax" || duties.some((o) => o.id === x.obligation));
const inTime = (due: string, filed: string | undefined): string => !filed ? "still open" : filed <= due ? "on time" : "late";
/** The return filed for the cycle a duty is in now. */
const filedFor = (o: Obligation, filings: readonly Filing[]): Filing | undefined => {
  const from = isOften(o.recurrence) ? addMonths(o.due_date, -monthsIn(o.recurrence)) : "";
  return filings.filter((x) => x.obligation === o.id && x.due > from).toSorted((a, b) => b.due.localeCompare(a.due))[0];
};
const periodOfFiling = (x: Filing): Period => ({ name: x.period_start?.slice(0, 7) ?? "", start: x.period_start ?? x.period_end ?? "", end: x.period_end ?? "" });
/** The tax on sales the books hold for a return. Null where they do not say which of two returns an account belongs to, where the return is for another tax, or where they are in another currency than the return. */
const bookedFor = (f: Facts, x: Filing, filings: readonly Filing[]): number | null => {
  const period = periodOfFiling(x), regs = valuesOf(f, TaxRegistration).filter((r) => isSalesTax(r) && r.status !== "proposed"), reg = regs.find((r) => x.obligation !== undefined && r.obligation === x.obligation), alone = filings.filter((o) => o.period_end === x.period_end).length === 1;
  if (valuesOf(f, TaxRegistration).some((r) => x.obligation !== undefined && r.obligation === x.obligation && !isSalesTax(r))) return null;
  const lines = valuesOf(f, JournalEntry).filter((e) => isEntryIn(period, e)).flatMap(taxLines).map((l) => ({ ...l, owner: ownerOf(l.account, regs) }));
  const own = lines.filter((l) => alone || l.owner?.id === reg?.id);
  return !alone && (!reg || lines.some((l) => !l.owner)) || own.some((l) => l.tax.currency !== x.amount?.currency) ? null : sum(own.map((l) => l.tax.value));
};
const compliance = (f: Facts): Findings => {
  const duties = taxDuties(f).filter((o) => o.status !== "not-applicable").toSorted(byId), proven = duties.filter((o) => o.status !== "met" || o.evidence), filings = valuesOf(f, Filing).filter((x) => isTaxFiling(x, duties)).toSorted(byId), received = filings.filter((x) => !x.filed_on || x.confirmation);
  const regs = valuesOf(f, TaxRegistration).toSorted(byId), tied = regs.filter((r) => r.nexus?.length), payments = valuesOf(f, Payment), unnamed = payments.filter(saysNothing), named = payments.filter((p) => p.tax_period);
  const unproven = duties.filter((o) => !proven.includes(o)).map((o) => `the proof that the obligation ${o.id} was met`), unreceived = filings.filter((x) => !received.includes(x)).map((x) => `the proof that the filing ${x.id} was received`);
  const untied = regs.filter((r) => !r.nexus?.length && r.status !== "retired").map((r) => `what ties the business to ${r.jurisdiction}, on the tax registration ${r.id}`), unsettled = unnamed.map((p) => `which tax and period the payment ${p.id} was for`);
  const lacks = [...(proven.length ? [] : unproven), ...(received.length ? [] : unreceived), ...(tied.length ? [] : untied), ...(named.length ? [] : unsettled)];
  if (lacks.length) return { ...nothing, lacks };
  const covered = (r: TaxRegistration): boolean => regs.some((x) => x.jurisdiction === r.jurisdiction && x.tax_scheme === r.tax_scheme && (x.status === "active" || x.status === undefined || x.exemption_reason)), gaps: Record<string, string[]> = {};
  for (const r of tied.filter((x) => !covered(x))) (gaps[r.jurisdiction] ??= []).push(...(r.nexus ?? []).map((n) => n.detail));
  const listed = valuesOf(f, Obligation).length > 0, states = listed ? proven.map((o) => [o.id, inTime(o.due_date, filedFor(o, received)?.filed_on)] as const)
    : regs.flatMap((r) => r.next_due && r.status !== "retired" ? [[r.id, inTime(r.next_due, received.find((x) => x.due === r.next_due)?.filed_on)] as const] : []);
  // With no registration to go by, a payment belongs to a return only while it is the one return for its period.
  const paidOn = (x: Filing): number | null => {
    const reg = regs.find((r) => x.obligation !== undefined && r.obligation === x.obligation), alone = received.filter((o) => o.period_end === x.period_end).length === 1, all = paidFor(payments, reg?.id, periodOfFiling(x));
    return !reg && !alone || all.some((m) => m.currency !== x.amount?.currency) ? null : sum(all.map((m) => m.value));
  };
  const shown = received.flatMap((x) => { if (!x.amount || !x.period_end) return []; const { amount } = x, books = bookedFor(f, x, received), paid = paidOn(x); return [[x.id, { from_books: books === null ? null : rounded(amount.value - books), from_paid: paid === null ? null : rounded(amount.value - paid) }] as const]; });
  return {
    ...nothing, ready: true, notes: [...unproven, ...unreceived, ...untied, ...unsettled].map((l) => `it still lacks ${l}`),
    figures: {
      "Each return due, with what was on time, late or still open": Object.fromEntries(states),
      "Places where the business has a tie and no registration in force": gaps,
      // Without the books nobody can say whether a return matches them.
      "The difference between each return and the books": valuesOf(f, JournalEntry).length ? Object.fromEntries(shown) : null,
    },
  };
};
export const taxWatch: Finder = { from: "9.9.2.6", reads: [Filing, TaxRegistration, Payment], awaits: [Obligation], mayRead: [JournalEntry], find: compliance };

// 9.9.2.7

const isWaiting = (n: AuthorityNotice): boolean => n.status === undefined || n.status === "open" || n.status === "in-progress";
/** A letter about tax: on a tax return or a tax duty, or in its own words. */
const isAboutTax = (f: Facts, n: AuthorityNotice): boolean => valuesOf(f, Filing).some((x) => x.id === n.filing && (x.kind === "tax-return" || x.kind === "payroll-tax")) || /\b(tax|vat|gst)\b/i.test(`${n.subject} ${n.authority}`);
const answerTo = (f: Facts, n: AuthorityNotice): { readonly lacks: readonly string[] } | { readonly want: Want; readonly respond_by: string } => {
  const filing = valuesOf(f, Filing).find((x) => x.id === n.filing), stands = !!filing && isBooked(filing), period = filing ? periodOfFiling(filing) : null;
  const entries = period?.end ? valuesOf(f, JournalEntry).filter((e) => isEntryIn(period, e) && taxLines(e).length).toSorted(byId) : [];
  const lacks = [
    ...(n.respond_by ? [] : [`the day the authority notice ${n.id} has to be answered by`]), ...(n.filing && !filing ? [`the filing ${n.filing} the letter asks about`] : []), ...(stands && !filing.amount ? [`the amount on the filing ${filing.id}`] : []),
    ...entries.filter((e) => !e.evidence?.length).map((e) => `the bill or receipt behind the journal entry ${e.id}`),
  ];
  if (lacks.length || !n.respond_by) return { lacks };
  const { respond_by } = n, taxes = entries.flatMap(taxLines).map((l) => l.tax), currency = taxes[0]?.currency ?? filing?.amount?.currency ?? "", booked = `${sum(taxes.filter((m) => m.currency === currency).map((m) => m.value))} ${currency}`, amount = filing?.amount ? `${filing.amount.value} ${filing.amount.currency}` : "";
  const facts = !filing ? [] : [stands ? `shows ${amount}` : "withdrawn", entries.length ? `books show ${booked}` : "books hold nothing"];
  return {
    respond_by, want: {
      type: AuthorityNotice, subject: { type: AuthorityNotice, id: n.id }, of: `authority-notice/${n.id}`, basis: [`authority-notice/${n.id}`, ...(filing ? [`filing/${filing.id}`] : []), ...entries.map((e) => `journal-entry/${e.id}`)],
      about: {
        shows: {
          letter: { authority: n.authority, reference: n.reference, subject: n.subject, kind: n.kind, respond_by, amount: n.amount }, return: filing ? { form: filing.form, title: filing.title, period_start: filing.period_start, period_end: filing.period_end, filed_on: filing.filed_on, shows: stands ? amount : "nothing, because it was withdrawn" } : "the letter names none",
          books: entries.map((e) => ({ day: e.entry_date, lines: e.lines, explanation: e.explanation })), tax_in_the_books: entries.length ? booked : "nothing",
        },
        must: [...(n.reference ? [n.reference] : []), respond_by, ...facts],
      },
      // An approved answer stands unless the authority would be left with an amount that is no longer true.
      news: (r) => !filing ? undefined : unsaid([stands ? { word: `return-${filing.amount?.value ?? 0}`, says: `shows ${amount}` } : { word: "withdrawn", says: "withdrawn" }])(r),
    },
  };
};
const letters = (f: Facts): Findings => {
  const all = valuesOf(f, AuthorityNotice).filter((n) => isWaiting(n) && isAboutTax(f, n)).toSorted(byId).map((n) => ({ n, answer: answerTo(f, n) })), ready = all.flatMap(({ n, answer }) => "want" in answer ? [{ n, ...answer }] : []);
  return {
    wants: ready.map((x) => x.want), lacks: all.flatMap(({ answer }) => "lacks" in answer ? answer.lacks : []),
    figures: ready.length ? { "Days left to answer": Object.fromEntries(ready.map((x) => [x.n.id, daysBetween(todayOf(f), x.respond_by)])) } : {},
  };
};
export const lettersToAnswer = asking({ from: "9.9.2.7", types: [AuthorityNotice], reads: [AuthorityNotice, Filing, JournalEntry], find: letters });
