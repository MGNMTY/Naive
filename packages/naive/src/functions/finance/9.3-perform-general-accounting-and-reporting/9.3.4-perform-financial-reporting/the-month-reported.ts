// What the reports on a month share (9.3.4.3 and 9.3.4.4): which month it is, and the budget, the forecast and the statements that go with it.
import type { Facts } from "../../../../engine/program/program.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { FinancialStatement } from "../../../../records/types/financial-statement.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../records/types/ledger-account.record.ts";
import { forEachOne, sum, totalOf } from "../../figures-and-words.ts";
import { kept, type Kept } from "../../records-of-a-run.ts";
import { currenciesIn, debitOf, gapBetween, isBooked, lastMonth, linesOfAll, monthOf, type Entry, type Line } from "../../the-books.ts";

/** Every entry of the reported year up to the month it reports, whether or not it stands. */
export const yearSoFar = (f: Facts): readonly Entry[] => { const month = lastMonth(f.today); return kept(f, JournalEntry).filter((e) => monthOf(e).slice(0, 4) === month.slice(0, 4) && monthOf(e) <= month); };
export const standing = (entries: readonly Entry[]): readonly Entry[] => entries.filter(isBooked);
export const inMonth = (f: Facts, entries: readonly Entry[]): readonly Entry[] => entries.filter((e) => monthOf(e) === lastMonth(f.today));

/** Whether an account holds income or spending. The bank, the stock and what is owed are neither. */
export const sideOf = (f: Facts, account: string): "income" | "expense" | undefined => { const type = kept(f, LedgerAccount).find((a) => a.id === account)?.value.account_type; return type === "income" || type === "expense" ? type : undefined; };
/** What lines come to on the side their account grows on, so income and spending are both above zero. */
export const amountOf = (lines: readonly Line[], side: "income" | "expense"): number => sum(lines.map((l) => side === "income" ? -debitOf(l) : debitOf(l)));

type BudgetLine = Budget["lines"][number];
/** The currency the books of the year are in. More than one is never added, and the guards say so. */
export const booksCurrency = (f: Facts): string | undefined => currenciesIn(linesOfAll(standing(yearSoFar(f))))[0];
/** The budget the business works by in the month: the base case that began last. */
const budgetOf = (f: Facts): Budget | undefined => { const month = lastMonth(f.today); return kept(f, Budget).map((b) => b.value).filter((b) => b.scenario === "base" && b.lines.some((l) => l.period === month)).toSorted((a, b) => b.start.localeCompare(a.start) || a.id.localeCompare(b.id))[0]; };
/** What that budget plans for the month. Null when none covers it, or when it is in another currency than the books. */
export const plannedLines = (f: Facts): readonly BudgetLine[] | null => {
  const month = lastMonth(f.today), budget = budgetOf(f);
  return budget && budget.currency === (booksCurrency(f) ?? budget.currency) ? budget.lines.filter((l) => l.period === month) : null;
};
export interface Gap { readonly money: number; readonly percent: number | null }
/** How far each account is from its plan. An account nobody planned for is all gap, and there is no percent of nothing. */
export const gapsToPlan = (f: Facts, lines: readonly Line[], sides: readonly ("income" | "expense")[]): Readonly<Record<string, Gap>> | null => {
  const planned = plannedLines(f);
  if (!planned) return null;
  const accounts = new Set([...planned.map((l) => l.account), ...lines.map((l) => l.account)].filter((a) => a !== undefined));
  return Object.fromEntries([...accounts].flatMap((a) => {
    const side = sideOf(f, a);
    return side && sides.includes(side) ? [[a, gapBetween(amountOf(lines.filter((l) => l.account === a), side), sum(planned.filter((l) => l.account === a).map((l) => l.amount)))]] : [];
  }));
};
/** What keeps the plan from being held against the books: a line without its account, or a budget in another currency. */
export const unplacedPlans = (f: Facts): readonly string[] => {
  const budget = budgetOf(f), books = booksCurrency(f);
  return budget && books && budget.currency !== books ? [`the budget ${budget.id} in ${books}, because the books are in ${books} and it is in ${budget.currency}`] : (plannedLines(f) ?? []).filter((l) => !l.account).map((l) => `the account of the budget line for ${l.category}`);
};

/** The newest agreed forecast of a kind that covers the month, the base case before any other. One made for a project says nothing of the whole. */
const forecastOf = (f: Facts, kind: Forecast["kind"]): readonly Kept<Forecast>[] => kept(f, Forecast)
  .filter((x) => x.value.status === "approved" && x.value.kind === kind && !x.value.project && x.value.period_start.slice(0, 7) <= lastMonth(f.today) && lastMonth(f.today) <= x.value.period_end.slice(0, 7))
  .toSorted((a, b) => Number(b.value.scenario === "base") - Number(a.value.scenario === "base") || (b.value.updated ?? "").localeCompare(a.value.updated ?? "")).slice(0, 1);
/** What each account is expected to come to, over the lines `counts` keeps, with the day the forecast was made so a reader can judge it. */
export const expected = (f: Facts, kinds: readonly Forecast["kind"][], counts: (_period: string) => boolean): unknown => {
  const found = kinds.flatMap((kind) => forecastOf(f, kind)), amounts = (x: Kept<Forecast>) => {
    const lines = x.value.lines.flatMap((l) => l.account && l.amount && counts(l.period) ? [{ account: l.account, amount: l.amount }] : []);
    return Object.fromEntries([...new Set(lines.map((l) => l.account))].map((a) => [a, totalOf(lines.filter((l) => l.account === a).map((l) => l.amount))]));
  };
  return found.length ? forEachOne(found, (x) => x.id, (x) => ({ madeOn: x.value.updated ?? null, amounts: amounts(x) })) : null;
};

/** The agreed statements whose period ends in the month. */
export const statementsOfMonth = (f: Facts): readonly Kept<FinancialStatement>[] => kept(f, FinancialStatement).filter((s) => s.value.status === "approved" && s.value.period_end.slice(0, 7) === lastMonth(f.today));
