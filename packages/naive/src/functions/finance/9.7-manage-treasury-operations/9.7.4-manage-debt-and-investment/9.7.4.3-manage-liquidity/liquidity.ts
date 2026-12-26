// How much cash the business could reach in time, and whether that is above the least it agreed to keep (9.7.4.3).
// Everything is counted in the currency of its cash. Nothing is stored.
import type { Facts } from "../../../../../engine/program/program.ts";
import { FinancialInstrument } from "../../../../../records/types/financial-instrument.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { cashAfter, flowsIn } from "../../cash-forecast.ts";
import { amountsIn, daysBetween, fromMinor, limitsOn, ready, split, wordsOnly } from "../../treasury-records.ts";
import { leftOut, rounded, say, sum, type Money } from "../../../figures-and-words.ts";
import { kept, todayOf, type Kept } from "../../../records-of-a-run.ts";

/** A balance older than this may no longer be true (the specification's week). */
const FRESH_DAYS = 7;
const WEEK = 7, MONTH = 31;

const active = (f: Facts): readonly Kept<FinancialInstrument>[] => kept(f, FinancialInstrument).filter((i) => i.value.status === "active");
const investments = (f: Facts): readonly Kept<FinancialInstrument>[] => active(f).filter((i) => i.value.kind === "investment");
/** What a holding is worth: its newest valuation, or what was paid for it. */
const worth = (f: Facts, i: FinancialInstrument): Money | undefined => (i.valuations ?? []).filter((v) => v.as_of.slice(0, 10) <= todayOf(f)).toSorted((a, b) => b.as_of.localeCompare(a.as_of))[0]?.amount ?? i.principal;

const creditLines = (f: Facts): readonly { readonly id: string; readonly limit: Money }[] => active(f).flatMap(({ id, value: i }) =>
  (i.kind === "loan" || i.kind === "credit-card") && i.limit && (!i.maturity_date || i.maturity_date >= todayOf(f)) ? [{ id, limit: i.limit }] : []);
/** What a credit line still has free, or null when no entry names the line, because then nobody knows what was drawn. An entry taken back names it and counts for nothing. */
const free = (f: Facts, { id, limit }: { readonly id: string; readonly limit: Money }): number | null => {
  const lines = kept(f, JournalEntry).flatMap(({ value: e }) => e.lines.filter((l) => l.financial_instrument === id).map((l) => ({ ...l, counts: e.status !== "draft" && e.status !== "void" })));
  const drawn = lines.filter((l) => l.counts).flatMap((l) => [...(l.credit?.currency === limit.currency ? [l.credit.value] : []), ...(l.debit?.currency === limit.currency ? [-l.debit.value] : [])]);
  return lines.length ? Math.max(0, rounded(limit.value - sum(drawn))) : null;
};

const cashOf = (f: Facts): Money | null => { const c = kept(f, MoneySummary)[0]?.value.cash; return c ? { value: fromMinor(c.amount, c.currency), currency: c.currency } : null; };

export const liquidityEntry = ready("a bank balance not more than a week old", [MoneySummary], (f) => kept(f, MoneySummary).some((s) => daysBetween(s.value.as_of, todayOf(f)) <= FRESH_DAYS));
export const liquidityExit = (f: Facts): { readonly ok: boolean; readonly why: string } => {
  const cash = cashOf(f);
  if (!cash) return { ok: false, why: "no bank balance can be read" };
  const { value: now, currency } = cash, sold = investments(f).map((i) => ({ id: i.id, days: i.value.days_to_cash, worth: worth(f, i.value) }));
  const within = (days: number): number => sum([now, ...sold.flatMap((s) => s.days !== undefined && s.days <= days && s.worth?.currency === currency ? [s.worth.value] : [])]);
  const lines = creditLines(f).map((l) => ({ ...l, free: free(f, l) })), known = lines.filter((l) => l.free !== null);
  // Where two policies each set a least, the higher one binds.
  const limits = limitsOn(f, /least|minimum|lowest/i, /cash|balance|reserve/i), leasts = amountsIn(limits, currency), least = Math.max(...leasts);
  const flows = flowsIn(f, currency), after = cashAfter(now, flows), last = after.at(-1);
  return { ok: true, why: say({
    "Cash that could be reached today, within a week and within a month": { today: within(0), week: within(WEEK), month: within(MONTH) },
    "Credit still free to draw": known.length ? split(known.map((l) => l.limit.currency), (c) => Object.fromEntries(known.filter((l) => l.limit.currency === c).map((l) => [l.id, l.free]))) : null,
    "How far cash is above or below the least to keep, today and at the end of each week forecast": leasts.length ? { today: rounded(now - least), ...Object.fromEntries(after.map((x) => [x.period.name, rounded(x.cash - least)])) } : null,
  }, [
    ...leftOut(sold.filter((s) => s.days === undefined).map((s) => s.id), "nothing says how long it takes to sell"),
    ...leftOut(sold.filter((s) => s.days !== undefined && s.worth && s.worth.currency !== currency).map((s) => s.id), `cash is in ${currency}`),
    ...leftOut(lines.filter((l) => l.free === null).map((l) => l.id), "no entry says how much of the credit line is drawn"),
    ...(limits.length ? wordsOnly(limits) : ["No least amount of cash to keep has been agreed."]),
    ...(!flows.length ? ["No forecast was made, so the coming weeks were not looked at."] : flows.some((x) => x.amount === null) ? [`The forecast has figures only up to ${last?.period.name ?? "today"}.`] : []),
  ]) };
};
