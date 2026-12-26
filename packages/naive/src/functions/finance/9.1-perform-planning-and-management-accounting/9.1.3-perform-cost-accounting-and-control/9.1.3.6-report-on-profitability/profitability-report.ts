// Last month's sales and profit by product and by unit (9.1.3.6). A cost that names no product, and is shared by sales, is
// carried by each product by its share of sales, and the same for units. What stays unnamed is said apart, so the parts
// still add up to the profit of the whole business, which is checked against the statement a person approved.
import { both, type Facts } from "../../../../../engine/program/program.ts";
import { FinancialStatement } from "../../../../../records/types/financial-statement.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { accountTypes, billLines, booksArePosted, currenciesOf, monthAfter, monthOf, postingsOf, profitOf, type Posting } from "../../books.ts";
import { lastMonth } from "../../../the-books.ts";
import { byName, distinct, figuresOf, forEach, needs, per, tidy, type Worked } from "../../figures.ts";
import { listed, sum } from "../../../figures-and-words.ts";
import { valuesOf } from "../../../records-of-a-run.ts";

const OTHER = "other sales";
/** What an account says when its cost is shared by sales. */
const BY_SALES = "sales";
type Line = FinancialStatement["figures"][number];

/** The approved profit or loss statement of the last month. One that covers a longer period is no check on a month. */
const statementOf = (f: Facts): FinancialStatement | undefined => valuesOf(f, FinancialStatement)
  .filter((s) => s.kind === "profit-or-loss" && s.status === "approved" && monthOf(s.period_start) === lastMonth(f.today) && monthOf(s.period_end) === lastMonth(f.today))
  .toSorted((a, b) => Number(a.entity !== undefined) - Number(b.entity !== undefined) || a.id.localeCompare(b.id))[0];
/** The line that states the whole profit: by its reporting line, or by its name, the last one that says it. */
const profitLine = (s: FinancialStatement | undefined): Line | undefined =>
  s?.figures.find((l) => /:(ProfitLoss|NetIncomeLoss)$/.test(l.taxonomy_element ?? "")) ?? s?.figures.findLast((l) => /^(net )?(profit|income|result|loss)\b/i.test(l.line));

const work = (f: Facts): Worked => {
  const month = lastMonth(f.today), before = monthAfter(month, -1), typeOf = accountTypes(f), driverOf = new Map(valuesOf(f, LedgerAccount).map((a) => [a.id, a.cost_driver?.trim().toLowerCase()]));
  const all = postingsOf(f).filter((p) => typeOf(p) === "income" || typeOf(p) === "expense"), statement = profitLine(statementOf(f)), billed = valuesOf(f, Invoice).some((i) => i.direction === "issued"), bills = billLines(f, "issued");
  const salesOf = (of: readonly Posting[]): number => profitOf(of.filter((p) => typeOf(p) === "income"));

  const inCurrency = (currency: string): Worked => {
    const ledger = all.filter((p) => p.currency === currency), now = ledger.filter((p) => p.month === month), then = ledger.filter((p) => p.month === before), sales = salesOf(now), whole = profitOf(now);
    const lines = bills.filter((l) => l.currency === currency && (l.month === month || l.month === before));
    const sold = (m: string, name: string): number => sum(lines.filter((l) => l.month === m && (l.product ?? OTHER) === name).map((l) => l.amount));
    const change = billed ? byName(distinct(lines.map((l) => l.product ?? OTHER)), (p) => ({ sales: sold(month, p), change: sold(month, p) - sold(before, p) }))
      : byName(distinct(now.map((p) => p.product)), (name) => { const s = salesOf(now.filter((p) => p.product === name)); return { sales: s, change: then.length ? s - salesOf(then.filter((p) => p.product === name)) : null }; });
    /** The profit of each name a posting can carry, after its part of what is shared by sales. */
    const profits = (nameOf: (_p: Posting) => string | undefined) => {
      const shared = -profitOf(now.filter((p) => typeOf(p) === "expense" && !nameOf(p) && driverOf.get(p.account) === BY_SALES));
      return byName(distinct(now.map(nameOf)), (name) => { const own = now.filter((p) => nameOf(p) === name), s = salesOf(own), profit = tidy(profitOf(own) - (sales === 0 ? 0 : shared * s / sales)); return { profit, share: per(profit, s) }; });
    };
    const products = profits((p) => p.product), named = tidy(sum(Object.values(products).map((p) => p.profit))), stated = statement?.amount.currency === currency ? statement.amount.value : null;
    return { notes: [], figures: {
      "Sales of each product, and the change from the period before": change,
      "Profit on each product and in each unit after shared costs split by sales, in money and as a share of sales": { products, units: profits((p) => p.unit) },
      "Whether the parts add up to the profit of the whole business": stated === null ? null : { products: named, not_named: tidy(whole - named), statement: stated, agrees: tidy(whole) === tidy(stated) },
    } };
  };
  const worked = forEach(currenciesOf(...all.filter((p) => p.month === month), ...bills.filter((l) => l.month === month)), inCurrency);
  const unshared = distinct(all.filter((p) => p.month === month && typeOf(p) === "expense" && (!p.product || !p.unit) && driverOf.get(p.account) !== BY_SALES).map((p) => p.account));
  return { ...worked, notes: [
    ...worked.notes,
    ...(statement ? [] : ["There is no approved statement of last month's profit, so the total was checked against nothing."]),
    ...(billed ? [] : ["There are no sales bills, so the sales are the ledger's."]),
    ...(unshared.length ? [`What ${listed(unshared)} holds that names no product or no unit is shared with none, and stands with what is not named.`] : []),
  ] };
};

export const profitabilityReport = {
  entry: both(
    booksArePosted,
    needs(LedgerAccount, "the list of accounts"),
    needs(FinancialStatement, "a profit or loss statement that says why its profit moved", (_statements, f) => { const l = profitLine(statementOf(f)); return !l || l.explanation !== undefined || l.prior_amount === undefined || l.prior_amount.value === l.amount.value; }),
  ),
  exit: figuresOf("profit is shown by product and by unit", [JournalEntry, FinancialStatement, LedgerAccount, Invoice], work),
};
