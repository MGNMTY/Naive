// What a rise in interest rates would cost the business (9.7.5.2): on what it owes at a moving rate and has not covered,
// today and once the borrowing it expects is added. What a rise would earn on its own investments is not set against it,
// so the cost is never made to look smaller. Nothing is stored.
import type { Facts } from "../../../../../engine/program/program.ts";
import { FinancialInstrument } from "../../../../../records/types/financial-instrument.record.ts";
import { forecastLines } from "../../cash-forecast.ts";
import { amountsIn, limitsOn, ready, split, wordsOnly } from "../../treasury-records.ts";
import { leftOut, rounded, say, sum } from "../../../figures-and-words.ts";
import { kept, todayOf, type Kept } from "../../../records-of-a-run.ts";

const running = (f: Facts): readonly Kept<FinancialInstrument>[] => kept(f, FinancialInstrument).filter((i) => i.value.status === "active" && (!i.value.maturity_date || i.value.maturity_date >= todayOf(f)));
const loans = (f: Facts): readonly Kept<FinancialInstrument>[] => running(f).filter((i) => i.value.kind === "loan" || i.value.kind === "lease-finance");
/** Deals that turn a moving rate into a fixed one. A currency deal is a hedge too, and says nothing of a rate. */
const covers = (f: Facts): readonly Kept<FinancialInstrument>[] => running(f).filter((i) => i.value.kind === "hedge" && i.value.rate_basis === "floating");
const amount = (is: readonly Kept<FinancialInstrument>[], currency: string): number => sum(is.flatMap((i) => i.value.principal?.currency === currency ? [i.value.principal.value] : []));

/** What is owed at a moving rate. A loan that does not say is counted as moving until somebody does. */
const moving = (f: Facts): readonly Kept<FinancialInstrument>[] => loans(f).filter((i) => i.value.rate_basis !== "fixed");
/** New borrowing the forecast expects, less what it expects to repay. The forecast may say that it is at a fixed rate, and then it carries no such risk. */
const expected = (f: Facts) => forecastLines(f).flatMap((l) => {
  const way = /repay/i.test(l.measure) ? -1 : /borrow|loan/i.test(l.measure) ? 1 : 0;
  return way === 0 || !l.amount || l.assumptions.some((a) => /borrow|loan/i.test(a) && /\bfixed\b/i.test(a)) ? [] : [{ currency: l.amount.currency, value: way * l.amount.value }];
});
/** What falls due, by year, from today on. A loan with no schedule is due whole on its last day. */
const dues = (f: Facts): readonly { readonly year: string; readonly currency: string; readonly value: number }[] => loans(f).flatMap(({ value: i }) => {
  const parts = i.payment_schedule?.length ? i.payment_schedule : i.maturity_date && i.principal ? [{ due: i.maturity_date, principal: i.principal }] : [];
  return parts.flatMap((p) => p.principal && p.due >= todayOf(f) ? [{ year: p.due.slice(0, 4), ...p.principal }] : []);
});

export const interestEntry = ready("loans and investments, with whether the rate of a loan is fixed or moves", [FinancialInstrument], (f) => { const all = loans(f); return !all.length || all.some((i) => i.value.rate_basis !== undefined); });
export const interestExit = (f: Facts): { readonly ok: boolean; readonly why: string } => {
  const limits = limitsOn(f, /\brates?\b|interest|loan|borrow/i, /not covered|uncovered|unhedged|without cover|left open/i), more = expected(f), due = dues(f);
  const owed = [...new Set([...loans(f).flatMap((i) => i.value.principal ? [i.value.principal.currency] : []), ...more.map((m) => m.currency)])], currencies = owed.length ? owed : limits.flatMap((l) => l.amount ? [l.amount.currency] : []);
  const open = (c: string): number => rounded(amount(moving(f), c) - amount(covers(f), c)), aPoint = (n: number): number => rounded(Math.max(0, n) / 100);
  const left = (c: string): number | null => { const most = amountsIn(limits, c); return most.length ? Math.max(0, rounded(open(c) - Math.min(...most))) : null; };
  return { ok: true, why: say({
    "What a one point rise in rates would cost in a year after cover, today and once the borrowing expected is added":
      split(currencies, (c) => ({ today: aPoint(open(c)), ...(more.some((m) => m.currency === c) ? { expected: aPoint(open(c) + sum(more.filter((m) => m.currency === c).map((m) => m.value))) } : {}) })),
    "What falls due each year": split(due.map((d) => d.currency), (c) => Object.fromEntries([...new Set(due.filter((d) => d.currency === c).map((d) => d.year))].toSorted().map((y) => [y, sum(due.filter((d) => d.currency === c && d.year === y).map((d) => d.value))]))),
    "How much of what is owed today is left to cover under the policy": limits.some((l) => l.amount) ? split(currencies, left) : null,
  }, [
    ...(loans(f).some((i) => i.value.rate_basis === undefined) ? [`Counted as moving until somebody says: ${loans(f).filter((i) => i.value.rate_basis === undefined).map((i) => i.id).join(", ")}`] : []),
    ...leftOut(loans(f).filter((i) => !i.value.principal).map((i) => i.id), "nothing says how much is owed"),
    ...(limits.length ? wordsOnly(limits) : ["No limit has been set for what may be owed at a moving rate and not covered."]),
    ...(more.length ? [] : ["No forecast gives an amount of new borrowing, so only what is owed today is counted."]),
  ]) };
};
