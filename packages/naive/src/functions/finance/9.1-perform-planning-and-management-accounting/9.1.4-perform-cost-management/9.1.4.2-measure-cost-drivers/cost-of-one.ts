// What one of each cost driver costs (9.1.4.2): what was spent on an account in the last month, over how many times the
// thing that drives it happened. An account names its driver by the metric that counts it.
import { both, type Facts } from "../../../../../engine/program/program.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { countOfAll, countsIn, currenciesOf, isActual, monthOf, net, postingsOf } from "../../books.ts";
import { lastMonth } from "../../../the-books.ts";
import { byName, distinct, figuresOf, forEach, known, needs, per, type Worked } from "../../figures.ts";
import { listed } from "../../../figures-and-words.ts";
import { valuesOf } from "../../../records-of-a-run.ts";

/** The accounts that name a driver, each with it. */
const driven = (f: Facts): ReadonlyMap<string, string> => new Map(valuesOf(f, LedgerAccount).flatMap((a) => a.cost_driver ? [[a.id, a.cost_driver]] : []));

/** How many times a driver happened in the month, or null when no count covers the days of that month alone. */
const happened = (f: Facts, driver: string, month: string): number | null =>
  countOfAll(new Map([...countsIn(f, driver, month)].filter(([, r]) => r.period_start !== undefined && monthOf(r.period_start) === month)));

const work = (f: Facts): Worked => {
  const month = lastMonth(f.today), drivers = driven(f), accounts = [...drivers.keys()].toSorted(), counts = new Map(distinct(drivers.values()).map((d) => [d, happened(f, d, month)]));
  const counted = [...counts].flatMap(([d, n]) => n === null ? [] : [`${n} of ${d}`]), uncounted = [...counts].filter(([, n]) => n === null).map(([d]) => d), idle = [...counts].filter(([, n]) => n === 0).map(([d]) => d);
  if (!valuesOf(f, JournalEntry).length) return { figures: {}, notes: [`Nothing is posted yet, so what one costs is not known.${counted.length ? ` The count for ${month} is ${listed(counted)}.` : ""}`] };
  const posted = postingsOf(f).filter((p) => p.month === month), blank = posted.some((p) => !p.account);
  const worked = forEach(currenciesOf(...posted.filter((p) => drivers.has(p.account))), (currency) => {
    const cost = byName(accounts, (a) => net(posted.filter((p) => p.account === a && p.currency === currency)));
    return { notes: [], figures: {
      "The cost gathered on each account in the period": cost,
      "What one unit of its driver costs on each account": blank ? null : known(byName(accounts, (a) => per(cost[a] ?? 0, counts.get(drivers.get(a) ?? "") ?? 0))),
    } };
  });
  return { ...worked, notes: [
    ...worked.notes,
    ...(blank ? ["Part of the cost is posted to a blank account, so what one costs waits until it is sorted."] : []),
    ...(uncounted.length ? [`Nobody counted ${listed(uncounted)} for the days of ${month}, so what one costs is not known.`] : []),
    ...(idle.length ? [`${listed(idle)} did not happen in ${month}, so there is a cost and no cost of one.`] : []),
  ] };
};

export const costOfOne = {
  entry: both(
    needs(LedgerAccount, "an account that says what drives its cost", (accounts) => accounts.some((a) => a.cost_driver)),
    needs(MetricReading, "a count of what drives the costs, with the days it covers", (readings, f) => { const drivers = new Set(driven(f).values()); return readings.some((r) => isActual(r) && drivers.has(r.metric) && r.period_start !== undefined); }),
  ),
  exit: figuresOf("the cost of each driver is said", [LedgerAccount, JournalEntry, MetricReading], work),
};
