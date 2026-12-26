// 9.3.4.3: how each unit of the business did in the month that ended: what it earned and spent, how far that is from the plan, and what it owns and owes.
import type { Facts } from "../../../../../engine/program/program.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { FinancialStatement } from "../../../../../records/types/financial-statement.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { forEachOne, rounded, type Figures } from "../../../figures-and-words.ts";
import { goodEnough, kept } from "../../../records-of-a-run.ts";
import { cannotBeAdded, lastMonth, linesOfAll, type Entry, type Line } from "../../../the-books.ts";
import { amountOf, expected, gapsToPlan, inMonth, sideOf, standing, statementsOfMonth, unplacedPlans, yearSoFar } from "../the-month-reported.ts";

const incomeOrSpending = (f: Facts, entries: readonly Entry[]): readonly Line[] => linesOfAll(entries).filter((l) => sideOf(f, l.account));
/** A unit whose entries were all taken back is still shown, at zero, so a reader sees it was looked at. */
const unitsOf = (f: Facts): readonly string[] => [...new Set(incomeOrSpending(f, yearSoFar(f)).flatMap((l) => l.org_unit ?? []))];
const resultOf = (f: Facts, lines: readonly Line[]) => ({ income: amountOf(lines.filter((l) => sideOf(f, l.account) === "income"), "income"), spending: amountOf(lines.filter((l) => sideOf(f, l.account) === "expense"), "expense") });
const profitBy = (f: Facts, lines: readonly Line[], by: "product" | "customer"): Readonly<Record<string, number>> =>
  Object.fromEntries([...new Set(lines.flatMap((l) => l[by] ?? []))].map((k) => { const r = resultOf(f, lines.filter((l) => l[by] === k)); return [k, rounded(r.income - r.spending)]; }));
const balanceSheets = (f: Facts) => statementsOfMonth(f).filter((s) => s.value.kind === "balance-sheet");

export const unitBooks = goodEnough({
  says: "every journal-entry for income or spending names its unit, on an agreed ledger-account, and what goes with it is explained",
  needs: [JournalEntry, LedgerAccount], weighs: [Budget, FinancialStatement],
  lacking: (f) => {
    const entries = standing(yearSoFar(f)), used = new Set(linesOfAll(entries).map((l) => l.account));
    return [
      ...cannotBeAdded(entries, f),
      ...entries.filter((e) => incomeOrSpending(f, [e]).some((l) => !l.org_unit)).map((e) => `the unit that journal-entry ${e.id} is for`),
      ...kept(f, LedgerAccount).filter((a) => a.value.status === "proposed" && used.has(a.id)).map((a) => `ledger-account ${a.id} to be agreed`),
      ...unplacedPlans(f),
      ...balanceSheets(f).flatMap((s) => s.value.figures.filter((x) => x.prior_amount && x.prior_amount.value !== x.amount.value && !x.explanation).map((x) => `why ${x.line} moved in financial-statement ${s.id}`)),
    ];
  },
});
export const unitReport = (f: Facts): Figures => {
  const year = standing(yearSoFar(f)), lines = incomeOrSpending(f, year), month = incomeOrSpending(f, inMonth(f, year)), sheets = balanceSheets(f);
  return {
    "The unit's income and spending, for the month and the year so far": Object.fromEntries(unitsOf(f).map((unit) => [unit, { month: resultOf(f, month.filter((l) => l.org_unit === unit)), year: resultOf(f, lines.filter((l) => l.org_unit === unit)) }])),
    "The gap to the budget, in money and percent": gapsToPlan(f, month, ["income", "expense"]),
    "Profit by product and by customer": { products: profitBy(f, lines, "product"), customers: profitBy(f, lines, "customer") },
    "What the full year is now expected to come to": expected(f, ["sales", "cost"], (period) => period.startsWith(lastMonth(f.today).slice(0, 4))),
    "What the unit owns and owes at the month end": sheets.length ? forEachOne(sheets, (s) => s.value.entity ?? s.id, (s) => Object.fromEntries(s.value.figures.map((x) => [x.line, x.amount.value]))) : null,
  };
};
