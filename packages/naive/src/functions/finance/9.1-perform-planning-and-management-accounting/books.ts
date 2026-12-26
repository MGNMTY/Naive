// What the activities of 9.1 read out of the ledger, the bills, the counts and the payroll. Pure: each function takes the
// facts of a run and answers from them, and a record that is a draft, cancelled or void counts for nothing.
import { changed, reaches, type Facts, type Guard, type ProgramTrigger } from "../../../engine/program/program.ts";
import { BillOfMaterials } from "../../../records/types/bill-of-materials.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import type { PayRun } from "../../../records/types/pay-run.record.ts";
import { PriceList } from "../../../records/types/price-list.record.ts";
import type { Policy } from "../../../records/types/policy.record.ts";
import type { Timesheet } from "../../../records/types/timesheet.record.ts";
import { distinct, needs, recordsOf, sum } from "./figures.ts";

export const monthOf = (day: string): string => day.slice(0, 7);
/** The month `n` months after the given one, or before it when `n` is below zero. */
export const monthAfter = (month: string, n: number): string => new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)) - 1 + n, 1)).toISOString().slice(0, 7);
/** The last month that is over, which is the period these reports cover. */
export const lastMonth = (f: Facts): string => monthAfter(monthOf(f.today), -1);
export const isMonth = (period: string): boolean => /^\d{4}-(0[1-9]|1[0-2])$/.test(period);
/** Every month from one to another, both included. */
export const monthsFrom = (first: string, last: string): readonly string[] => { const out: string[] = []; for (let m = first; m <= last; m = monthAfter(m, 1)) out.push(m); return out; };

/** An entry or a bill that counts: it was issued and nobody took it back. One that is disputed counts until it is settled or void. */
const stands = (r: { readonly status?: string | undefined }): boolean => r.status === "issued" || r.status === "settled" || r.status === "disputed";

/** The guard every report from the ledger opens with. Entries nobody posted yet are no books, and empty books would look like a saving. One that was posted and made void since counts as looked at. */
export const booksArePosted: Guard = needs(JournalEntry, "the ledger holds entries that were posted", (entries) => entries.some((e) => e.status !== undefined && e.status !== "draft"));

/** What starts a report from the ledger again: an entry that is posted, taken back or put right, and an account that is sorted otherwise. */
export const whenTheBooksMove: readonly ProgramTrigger[] = [
  reaches(JournalEntry, "issued", {}), reaches(JournalEntry, "void", {}), changed(JournalEntry, ["lines"]), changed(LedgerAccount, ["account_type", "taxonomy_element", "cost_driver"]),
];

/** One side of one line of an entry in the ledger. */
export interface Posting {
  readonly date: string; readonly month: string; readonly account: string; readonly currency: string;
  /** Above zero for a debit and below zero for a credit. */
  readonly amount: number;
  readonly product: string | undefined; readonly customer: string | undefined; readonly unit: string | undefined;
}
/** Every line posted to the ledger. An entry whose period is no single month falls in the month of its date. */
export const postingsOf = (f: Facts): readonly Posting[] => recordsOf(f, JournalEntry).filter(stands).flatMap((e) => {
  const month = e.period !== undefined && isMonth(e.period) ? e.period : monthOf(e.entry_date);
  return e.lines.flatMap((l) => ([[l.debit, 1], [l.credit, -1]] as const).flatMap(([side, sign]): readonly Posting[] => side === undefined ? [] : [{
    date: e.entry_date, month, account: l.account, currency: side.currency, amount: sign * side.value, product: l.product, customer: l.customer, unit: l.org_unit,
  }]));
});
/** What postings come to: a cost is above zero and an income below it. */
export const net = (postings: readonly Posting[]): number => sum(postings.map((p) => p.amount));
/** What postings to income and expense accounts leave as profit. */
export const profitOf = (postings: readonly Posting[]): number => -net(postings);

export type AccountType = LedgerAccount["account_type"];
/** The type of an account the business's list of accounts holds, or undefined for one it does not hold. A retired account still says what was posted to it. */
export const accountTypes = (f: Facts): ((_p: Posting) => AccountType | undefined) => {
  const types = new Map(recordsOf(f, LedgerAccount).map((a) => [a.id, a.account_type]));
  return (p) => types.get(p.account);
};
/**
 * The type of an account for work that can do without the list of accounts. An account the list does not hold is taken by
 * which side it stands on over all time: one that stands on the credit side earns, and any other costs.
 */
export const accountTypesOrGuess = (f: Facts, all: readonly Posting[]): ((_p: Posting) => AccountType) => {
  const listed = accountTypes(f), stand = new Map<string, number>();
  for (const p of all) stand.set(p.account, (stand.get(p.account) ?? 0) + p.amount);
  return (p) => listed(p) ?? ((stand.get(p.account) ?? 0) < 0 ? "income" : "expense");
};

/** One line of a bill that counts. A credit note takes away what the bill before it added. */
export interface BillLine {
  readonly bill: string; readonly month: string; readonly currency: string; readonly amount: number;
  readonly customer: string | undefined; readonly product: string | undefined; readonly account: string | undefined;
  readonly description: string; readonly quantity: number | undefined; readonly price: number | undefined; readonly credits: boolean;
}
/** Every line the business billed (`issued`) or was billed (`received`). A claim on a supplier is no sale, so it is left out. */
export const billLines = (f: Facts, direction: Invoice["direction"]): readonly BillLine[] =>
  recordsOf(f, Invoice).filter((i) => i.direction === direction && stands(i) && i.kind !== "chargeback").flatMap((i) => i.lines.map((l) => {
    const credits = i.kind === "credit-note";
    return {
      bill: i.id, month: monthOf(i.issue_date), currency: l.line_amount.currency, amount: credits ? -Math.abs(l.line_amount.value) : l.line_amount.value,
      customer: i.customer, product: l.product, account: l.account, description: l.description, quantity: l.quantity, price: l.unit_price?.value, credits,
    };
  }));

export const isActual = (r: MetricReading): boolean => r.scenario === undefined || r.scenario === "actual";
/** What a metric counted in one month, by the part each count is for, `""` for a count of the whole. The last count of the month stands for it. */
export const countsIn = (f: Facts, metric: string, month: string): ReadonlyMap<string, MetricReading> => {
  const out = new Map<string, MetricReading>();
  for (const r of recordsOf(f, MetricReading).filter((x) => x.metric === metric && isActual(x) && monthOf(x.as_of) === month).toSorted((a, b) => a.as_of.localeCompare(b.as_of))) out.set(r.entity ?? "", r);
  return out;
};
/** The count of the whole business: the one that says so, or else the parts together. Null when nobody counted. */
export const countOfAll = (counts: ReadonlyMap<string, MetricReading>): number | null =>
  counts.size === 0 ? null : counts.get("")?.value ?? sum([...counts.values()].map((r) => r.value));

/** What the business pays for one hour of work, with what the employer pays on top, from one finished payroll. */
export interface HourOfWork { readonly cost: number; readonly currency: string; readonly until: string; /** People whose pay names no hours, whose pay is left out. */ readonly without: number }
/** The last finished payroll, passing over one that a later payroll corrected. */
export const lastPayroll = (runs: readonly PayRun[]): PayRun | undefined => {
  const done = runs.filter((r) => r.status === "completed"), corrected = new Set(done.map((r) => r.corrects?.run));
  return done.filter((r) => !corrected.has(r.id)).toSorted((a, b) => b.period_end.localeCompare(a.period_end) || a.id.localeCompare(b.id))[0];
};
export const hourOfWork = (run: PayRun | undefined): HourOfWork | null => {
  const lines = (run?.lines ?? []).filter((l) => (l.hours ?? 0) > 0), hours = sum(lines.map((l) => l.hours ?? 0));
  if (!run || hours === 0) return null;
  const onTop = (l: PayRun["lines"][number]): number => sum((l.items ?? []).filter((i) => i.kind === "employer-tax" || i.kind === "employer-contribution").map((i) => i.amount.value));
  return { cost: sum(lines.map((l) => l.gross.value + onTop(l))) / hours, currency: run.currency, until: run.period_end, without: run.lines.length - lines.length };
};

/** The hours people worked in one month, from timesheets somebody approved. Holiday, sickness and leave are no work. */
export const hoursWorked = (sheets: readonly Timesheet[], month: string): readonly Timesheet["entries"][number][] =>
  sheets.filter((t) => t.status === "approved" || t.status === "fulfilled").flatMap((t) => t.entries)
    .filter((e) => monthOf(e.date) === month && (e.pay_code === undefined || e.pay_code === "regular" || e.pay_code === "overtime"));

/** The list of parts one product is made to today, or undefined when none is approved. */
export const planFor = (f: Facts, product: string): BillOfMaterials | undefined => recordsOf(f, BillOfMaterials)
  .filter((b) => b.product === product && b.status === "approved" && (b.effective_from ?? "") <= f.today)
  .toSorted((a, b) => (b.effective_from ?? "").localeCompare(a.effective_from ?? "") || a.id.localeCompare(b.id))[0];

/** The currencies amounts are in. */
export const currenciesOf = (...amounts: readonly { readonly currency: string }[]): readonly string[] => distinct(amounts.map((a) => a.currency));

/** How large a difference may be before it needs a reason: an amount, or a share of the plan. */
export type Limit = { readonly amount: number; readonly currency: string } | { readonly share: number };
const inForce = (policies: readonly Policy[], id: string, today: string) => policies
  .filter((p) => p.status === "approved" && p.topic === "budget" && p.effective_from <= today).toSorted((a, b) => b.effective_from.localeCompare(a.effective_from))
  .flatMap((p) => (p.limits ?? []).filter((l) => l.id === id))[0];
/** The limit with this id in the budget policy a person approved. Null when no policy sets it, `"unclear"` when it gives neither an amount nor a share such as `10%`. */
export const limitOn = (policies: readonly Policy[], id: string, today: string): Limit | "unclear" | null => {
  const limit = inForce(policies, id, today);
  if (!limit) return null;
  if (limit.amount) return { amount: limit.amount.value, currency: limit.amount.currency };
  const share = /^\s*(\d+(?:\.\d+)?)\s*%\s*$/.exec(limit.text ?? "")?.[1];
  return share === undefined ? "unclear" : { share: Number(share) / 100 };
};
/** Whether a difference is over a limit. Null when the limit is in another currency, because the two cannot be compared. */
export const isOver = (limit: Limit, difference: number, planned: number, currency: string): boolean | null =>
  "share" in limit ? Math.abs(difference) > Math.abs(planned) * limit.share : limit.currency === currency ? Math.abs(difference) > limit.amount : null;

/** What one unit of a product sells for today, for anybody who buys just one, or undefined when no approved price list says so. */
export const priceOf = (f: Facts, product: string): { readonly value: number; readonly currency: string } | undefined => recordsOf(f, PriceList)
  .filter((l) => l.status === "approved" && (l.valid_from ?? "") <= f.today && (l.valid_to === undefined || l.valid_to >= f.today))
  .toSorted((a, b) => Number(a.segment !== undefined) - Number(b.segment !== undefined) || (b.valid_from ?? "").localeCompare(a.valid_from ?? "") || a.id.localeCompare(b.id))
  .flatMap((l) => l.lines.filter((x) => x.product === product).toSorted((a, b) => (a.minimum_quantity ?? 0) - (b.minimum_quantity ?? 0)))[0]?.price;

/**
 * The postings that say what making and running something took: what was spent, and what moved into stock and out again.
 * What was earned, owed to or by the business, paid from the bank or put in by an owner is no cost.
 */
export const outlay = (f: Facts): readonly Posting[] => {
  const all = postingsOf(f), typeOf = accountTypesOrGuess(f, all), stock = new Set(recordsOf(f, LedgerAccount).filter((a) => /(^|:)Inventory/.test(a.taxonomy_element ?? "")).map((a) => a.id));
  return all.filter((p) => { const type = typeOf(p); return type === "expense" || (type === "asset" && stock.has(p.account)); });
};
