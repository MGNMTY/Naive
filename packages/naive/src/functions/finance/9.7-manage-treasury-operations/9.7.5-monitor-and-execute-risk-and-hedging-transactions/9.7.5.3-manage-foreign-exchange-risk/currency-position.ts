// What the business holds and owes in each foreign currency, and what a move in the rate would cost (9.7.5.3). Each
// currency has figures of its own. Whether to cover a position is decided elsewhere (9.10.3). Nothing is stored.
import type { Facts } from "../../../../../engine/program/program.ts";
import { ExchangeRate } from "../../../../../records/types/exchange-rate.record.ts";
import { FinancialInstrument } from "../../../../../records/types/financial-instrument.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { flowOf, forecastLines } from "../../cash-forecast.ts";
import { amountsIn, limitsOn, ready, wordsOnly } from "../../treasury-records.ts";
import { leftOut, rounded, say, sum, type Money } from "../../../figures-and-words.ts";
import { kept, todayOf, type Kept } from "../../../records-of-a-run.ts";

/** The rates a position may be worked out at: dated, from a named source, and a real rate, not an average or the one a budget was set at. */
const rates = (f: Facts): readonly ExchangeRate[] => kept(f, ExchangeRate).map((r) => r.value).filter((r) => r.source && r.rate_date <= todayOf(f) && r.kind !== "budget" && r.kind !== "average").toSorted((a, b) => b.rate_date.localeCompare(a.rate_date));
/** The currency the business counts in: the one most of its rates are quoted in. */
const homeOf = (f: Facts): string => {
  const quoted = rates(f).map((r) => r.quote_currency), times = (c: string): number => quoted.filter((q) => q === c).length;
  return [...new Set(quoted)].toSorted((a, b) => times(b) - times(a) || a.localeCompare(b))[0] ?? "";
};
/** What one unit of a currency is worth at home by the newest rate, whichever way round the rate is written. */
const rateOf = (f: Facts, currency: string): { readonly rate: number; readonly on: string } | null => {
  const home = homeOf(f), r = rates(f).find((x) => (x.base_currency === currency && x.quote_currency === home) || (x.base_currency === home && x.quote_currency === currency));
  return r ? { rate: r.base_currency === currency ? r.rate : 1 / r.rate, on: r.rate_date } : null;
};

const isOut = (e: Kept<JournalEntry>): boolean => e.value.status === "draft";
const booked = (f: Facts): readonly Kept<JournalEntry>[] => kept(f, JournalEntry).filter((e) => !isOut(e) && e.value.status !== "void");
const typeOf = (f: Facts, account: string): LedgerAccount | undefined => kept(f, LedgerAccount).find((l) => l.id === account)?.value;
/** What the books say is held less owed. A sale or a cost is neither: the money it brought or took is on another line. A retired account may still be owed, so it counts. */
const inBooks = (f: Facts): readonly Money[] => booked(f).flatMap((e) => e.value.lines).filter((l) => ["asset", "liability"].includes(typeOf(f, l.account)?.account_type ?? ""))
  .flatMap((l) => [...(l.debit ? [l.debit] : []), ...(l.credit ? [{ value: -l.credit.value, currency: l.credit.currency }] : [])]);
const deals = (f: Facts): readonly Kept<FinancialInstrument>[] => kept(f, FinancialInstrument).filter((i) => i.value.status === "active" && i.value.kind === "hedge" && i.value.derivative_type !== undefined && (!i.value.maturity_date || i.value.maturity_date >= todayOf(f)));
const covered = (f: Facts): readonly Money[] => deals(f).flatMap((i) => i.value.legs ?? []).map((l) => ({ value: l.direction === "receive" ? l.amount.value : -l.amount.value, currency: l.amount.currency }));
const coming = (f: Facts): readonly Money[] => forecastLines(f).flatMap((l) => l.amount ? [{ value: flowOf(l.measure) * l.amount.value, currency: l.amount.currency }] : []);
const within = (moves: readonly Money[], currency: string): number => sum(moves.filter((m) => m.currency === currency).map((m) => m.value));

/** An account a line in another currency is on, whose type nobody settled. The type says whether the line counts, so the position waits for it. */
const unsettled = (f: Facts): readonly string[] => [...new Set(booked(f).flatMap((e) => e.value.lines).filter((l) => [l.debit, l.credit].some((m) => m && m.currency !== homeOf(f))).map((l) => l.account))].filter((a) => { const l = typeOf(f, a); return !l || l.status === "proposed"; });

export const currencyEntry = ready("the books, the ledger accounts with their types settled, a dated rate that says where it was read, and the deals and loans",
  [JournalEntry, LedgerAccount, ExchangeRate, FinancialInstrument], (f) => rates(f).length > 0 && !unsettled(f).length);
export const currencyExit = (f: Facts): { readonly ok: boolean; readonly why: string } => {
  const home = homeOf(f), books = inBooks(f), cover = covered(f), ahead = coming(f), limits = limitsOn(f, /not covered|uncovered|unhedged|without cover|left open/i).filter((l) => l.amount?.currency !== home);
  const foreign = [...new Set([...books, ...cover, ...ahead].map((m) => m.currency))].filter((c) => c !== home).toSorted(), net = (c: string): number => rounded(within(books, c) + within(cover, c));
  const priced = foreign.flatMap((c) => { const r = rateOf(f, c); return r ? [{ c, ...r }] : []; }), capped = foreign.filter((c) => amountsIn(limits, c).length);
  return { ok: true, why: say({
    "What is held less what is owed in each foreign currency after cover": Object.fromEntries(foreign.map((c) => [c, net(c)])),
    "What a ten percent move in each rate would cost, with the sales and costs expected": Object.fromEntries(priced.map(({ c, rate }) => [c, rounded(Math.abs(net(c) + within(ahead, c)) * rate * 0.1)])),
    "How much of each foreign currency is left to cover under the policy": capped.length ? Object.fromEntries(capped.map((c) => [c, Math.max(0, rounded(Math.abs(net(c)) - Math.min(...amountsIn(limits, c))))])) : null,
  }, [
    ...priced.map(({ c, on }) => `The ${c} rate is from ${on}, and its cost is in ${home}.`), ...foreign.filter((c) => !rateOf(f, c)).map((c) => `No rate was found for ${c}, so what a move would cost is not known.`),
    ...leftOut(kept(f, JournalEntry).filter(isOut).map((e) => e.id), "the entry is still a draft"), ...leftOut(deals(f).filter((i) => !i.value.legs?.length).map((i) => i.id), "the deal does not say how much of which currency it covers"),
    ...(forecastLines(f).some((l) => l.amount) ? [] : ["No forecast gives an amount, so sales and costs that are only expected are not counted."]), ...(limits.length ? wordsOnly(limits) : ["No limit has been set for what may be left uncovered."]),
  ]) };
};
