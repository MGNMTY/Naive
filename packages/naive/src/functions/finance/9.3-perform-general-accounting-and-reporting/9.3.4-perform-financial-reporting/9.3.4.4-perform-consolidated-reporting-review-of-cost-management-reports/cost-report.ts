// 9.3.4.4: what the whole business spent in the month that ended, by unit and together, how far that is from the plan, and which large gaps nobody has explained.
import type { Facts } from "../../../../../engine/program/program.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { FinancialStatement } from "../../../../../records/types/financial-statement.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { rounded, sum, type Figures } from "../../../figures-and-words.ts";
import { goodEnough, kept } from "../../../records-of-a-run.ts";
import { cannotBeAdded, linesOfAll, type Entry, type Line } from "../../../the-books.ts";
import { amountOf, booksCurrency, expected, gapsToPlan, inMonth, sideOf, standing, statementsOfMonth, unplacedPlans, yearSoFar, type Gap } from "../the-month-reported.ts";

/** A dealing between the group's own companies. Counting it would count the same cost twice. */
const isInside = (e: Entry): boolean => e.value.counterparty_entity !== undefined || e.value.adjustment_kind === "intercompany" || e.value.adjustment_kind === "elimination";
const monthOnly = (f: Facts): readonly Entry[] => standing(inMonth(f, yearSoFar(f)));
const costLines = (f: Facts): readonly Line[] => linesOfAll(monthOnly(f).filter((e) => !isInside(e))).filter((l) => sideOf(f, l.account) === "expense");

const byUnit = (lines: readonly Line[]): Readonly<Record<string, number>> => Object.fromEntries([...new Set(lines.flatMap((l) => l.org_unit ?? []))].map((u) => [u, amountOf(lines.filter((l) => l.org_unit === u), "expense")]));
/** A shared cost over the units by the driver somebody named: their own costs, or the same for each. With any other driver it stays in one line, because a guess would be wrong. */
const spreadOf = (shared: number, driver: string | undefined, own: Readonly<Record<string, number>>): Readonly<Record<string, number>> | null => {
  const units = Object.keys(own), all = sum(Object.values(own)), equally = /\b(same for (every|each)|equal)/i.test(driver ?? "");
  if (!shared || !units.length || !equally && !(/\bown costs?\b/i.test(driver ?? "") && all > 0)) return null;
  const parts = units.map((u) => rounded(equally ? shared / units.length : shared * (own[u] ?? 0) / all));
  // What rounding leaves goes to the last unit, so the parts still add up to the whole.
  return Object.fromEntries(units.map((u, i) => [u, i === units.length - 1 ? rounded(shared - sum(parts.slice(0, -1))) : parts[i] ?? 0]));
};
const spreads = (f: Facts): Readonly<Record<string, unknown>> => {
  const lines = costLines(f), own = byUnit(lines);
  return Object.fromEntries([...new Set(lines.map((l) => l.account))].flatMap((a) => {
    const spread = spreadOf(amountOf(lines.filter((l) => l.account === a && !l.org_unit), "expense"), kept(f, LedgerAccount).find((x) => x.id === a)?.value.cost_driver, own);
    return spread ? [[a, spread]] : [];
  }));
};

/** From what size a gap has to be explained, when the agreed budget policy sets one in the currency of the books. */
const largeFrom = (f: Facts): number | undefined => kept(f, Policy).filter((p) => p.value.status === "approved" && p.value.topic === "budget").flatMap((p) => p.value.limits ?? []).find((l) => l.amount && l.amount.currency === (booksCurrency(f) ?? l.amount.currency) && /gap|varia/i.test(`${l.id} ${l.name}`))?.amount?.value;
const gaps = (f: Facts): Readonly<Record<string, Gap & { readonly large?: boolean }>> | null => {
  const found = gapsToPlan(f, costLines(f), ["expense"]), size = largeFrom(f);
  return found && size !== undefined ? Object.fromEntries(Object.entries(found).map(([a, g]) => [a, { ...g, large: Math.abs(g.money) >= size }])) : found;
};
const largeGaps = (f: Facts): readonly string[] => Object.entries(gaps(f) ?? {}).filter(([, g]) => g.large).map(([a]) => a);
const figuresOn = (f: Facts, account: string) => statementsOfMonth(f).flatMap((s) => s.value.figures.filter((x) => x.account === account));

export const costBooks = goodEnough({
  says: "every journal-entry between the group's own companies is marked, and a large gap in a financial-statement has its reason",
  needs: [JournalEntry, LedgerAccount], weighs: [Budget, FinancialStatement],
  lacking: (f) => [
    ...cannotBeAdded(monthOnly(f), f),
    ...monthOnly(f).filter((e) => e.value.counterparty_entity && !e.value.adjustment_kind).map((e) => `journal-entry ${e.id} to be marked as a dealing between the group's own companies`),
    ...unplacedPlans(f),
    ...largeGaps(f).filter((a) => figuresOn(f, a).length && figuresOn(f, a).every((x) => !x.explanation)).map((a) => `why ${a} is off its budget, which its financial-statement does not say`),
  ],
});
export const costReport = (f: Facts): Figures => {
  const lines = costLines(f), found = gaps(f);
  return {
    "Each cost by unit and for the group, without dealings between its own companies": Object.fromEntries([...new Set(lines.map((l) => l.account))].map((a) => { const on = lines.filter((l) => l.account === a); return [a, { units: byUnit(on), group: amountOf(on, "expense") }]; })),
    "The gap to the budget, and whether it is large enough to need an answer": found,
    "How each shared cost is spread over the units": spreads(f),
    "What each cost is now expected to come to by the end": expected(f, ["cost"], () => true),
    "The large gaps nobody has explained yet": found && largeFrom(f) !== undefined ? largeGaps(f).filter((a) => !figuresOn(f, a).some((x) => x.explanation)) : null,
  };
};
