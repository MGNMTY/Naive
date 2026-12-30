// What each part of the business earned in the last month (9.1.3.2). A cost is direct when it is posted to the unit that
// sold. A head office is a unit the others sit under and that sits under none, and its costs are shared among them by
// whatever drives each cost, such as desks or visits.
import { both, type Facts } from "../../../../../engine/program/program.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { OrgUnit } from "../../../../../records/types/org-unit.record.ts";
import { accountTypes, booksArePosted, countsIn, currenciesOf, postingsOf, profitOf, type Posting } from "../../books.ts";
import { lastMonth } from "../../../the-books.ts";
import { byName, distinct, figuresOf, forEach, needs, per, tidy, type Worked } from "../../figures.ts";
import { listed, sum } from "../../../figures-and-words.ts";
import { valuesOf } from "../../../records-of-a-run.ts";

/** The units that run or have run. One that closed keeps its results up to that day, and one only proposed has none. */
const unitsOf = (f: Facts): readonly OrgUnit[] => valuesOf(f, OrgUnit).filter((u) => u.status === "active" || u.status === "retired");

/** The unit at the top of each unit's line, itself when it sits under none. A line that comes back on itself ends where it does. */
const topsOf = (units: readonly OrgUnit[]): ReadonlyMap<string, string> => {
  const above = new Map(units.map((u) => [u.id, u.unit_of]));
  return new Map(units.map((u) => {
    const seen = new Set<string>();
    let at = u.id;
    for (let up = above.get(at); up !== undefined && above.has(up) && !seen.has(up); up = above.get(at)) { seen.add(at); at = up; }
    return [u.id, at];
  }));
};

const work = (f: Facts): Worked => {
  const units = unitsOf(f), top = topsOf(units), month = lastMonth(f.today), typeOf = accountTypes(f), posted = postingsOf(f).filter((p) => p.month === month);
  const all = posted.filter((p) => typeOf(p) === "income" || typeOf(p) === "expense"), driverOf = new Map(valuesOf(f, LedgerAccount).map((a) => [a.id, a.cost_driver]));
  const heads = distinct([...top].filter(([id, t]) => id !== t).map(([, t]) => t)), earning = units.filter((u) => !heads.includes(u.id));
  const unsorted = distinct(posted.filter((p) => typeOf(p) === undefined).map((p) => p.account || "a blank account")), headless = units.filter((u) => !u.head);

  /** What each unit under a head office uses of one driver, or null when nobody counted a unit that is open. */
  const used = (driver: string, office: string): ReadonlyMap<string, number> | null => {
    const under = earning.filter((u) => top.get(u.id) === office), counts = countsIn(f, driver, month);
    return under.some((u) => u.status === "active" && !counts.has(u.id)) ? null : new Map(under.flatMap((u) => { const n = counts.get(u.id)?.value; return n === undefined ? [] : [[u.id, n]]; }));
  };
  const inCurrency = (currency: string): Worked => {
    const postings = all.filter((p) => p.currency === currency), of = (unit: string, type: string): readonly Posting[] => postings.filter((p) => p.unit === unit && typeOf(p) === type);
    const carried = new Map(heads.length ? earning.map((u) => [u.id, 0]) : []), notes: string[] = [];
    for (const office of heads) for (const account of distinct(of(office, "expense").map((p) => p.account))) {
      const cost = -profitOf(of(office, "expense").filter((p) => p.account === account)), driver = driverOf.get(account), shares = driver === undefined ? null : used(driver, office), total = sum([...shares?.values() ?? []]);
      if (!shares || total === 0) notes.push(driver === undefined ? `Nothing says what ${account} is shared by, so it stays at ${office}.` : `The count of ${driver} for ${month} misses a unit, so ${account} stays at ${office}.`);
      else for (const [unit, n] of shares) carried.set(unit, (carried.get(unit) ?? 0) + cost * n / total);
    }
    const profits = byName(earning.map((u) => u.id).toSorted(), (u) => {
      const sales = profitOf(of(u, "income")), direct = -profitOf(of(u, "expense")), profit = tidy(sales - direct);
      return { sales, direct_costs: direct, profit, share: per(profit, sales) };
    });
    const ours = new Set(units.map((u) => u.id)), units_profit = sum(Object.values(profits).map((p) => p.profit)), head_office = profitOf(postings.filter((p) => heads.includes(p.unit ?? "")));
    return {
      figures: {
        "Sales, direct costs and profit of each unit, in money and as a share of its sales": profits,
        "The head office cost each unit carries": Object.fromEntries(carried),
        "How the units add up to the profit of the whole business": { units: units_profit, head_office, no_unit: profitOf(postings.filter((p) => !ours.has(p.unit ?? ""))), business: profitOf(postings) },
      }, notes,
    };
  };
  const worked = forEach(currenciesOf(...all), inCurrency);
  return { ...worked, notes: [
    ...worked.notes,
    ...(headless.length ? [`Nobody is named as the head of ${listed(headless.map((u) => u.id))}, so nobody answers for that profit yet.`] : []),
    ...(unsorted.length ? [`What is posted to ${listed(unsorted)} is no income and no cost the list of accounts knows, so it is left out.`] : []),
  ] };
};

export const unitProfit = {
  entry: both(
    booksArePosted,
    needs(OrgUnit, "the units of the business, with who leads them", (_units, f) => unitsOf(f).some((u) => u.head)),
    needs(LedgerAccount, "the list of accounts"),
    // Without a cost that is shared by a count, no count is needed.
    { ...needs(MetricReading, "a count of what the head office costs are shared by"), holds: (f: Facts) => valuesOf(f, MetricReading).length > 0 || !valuesOf(f, LedgerAccount).some((a) => a.cost_driver) },
  ),
  exit: figuresOf("each unit's profit adds up to the profit of the business", [JournalEntry, OrgUnit, LedgerAccount, MetricReading], work),
};
