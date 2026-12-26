// What one unit of each product costs (9.1.3.4): its materials at the latest price, the work in it, and its share of the
// overhead by the minutes of work it takes. A product that lacks one of its parts gets no sheet, because a cost that
// leaves something out is too low.
import { both, type Facts } from "../../../../../engine/program/program.ts";
import { BillOfMaterials } from "../../../../../records/types/bill-of-materials.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { PayRun } from "../../../../../records/types/pay-run.record.ts";
import { PriceList } from "../../../../../records/types/price-list.record.ts";
import { PurchaseOrder } from "../../../../../records/types/purchase-order.record.ts";
import { countOfAll, countsIn, currenciesOf, hourOfWork, isActual, lastPayroll, net, planFor, postingsOf, priceOf } from "../../books.ts";
import { lastMonth } from "../../../the-books.ts";
import { distinct, figuresOf, forEach, needs, needsIfAny, type Worked } from "../../figures.ts";
import { listed, sum } from "../../../figures-and-words.ts";
import { valuesOf } from "../../../records-of-a-run.ts";

type Part = BillOfMaterials["lines"][number];
interface Price { readonly value: number; readonly currency: string }

/** What one of an item cost on the last order that stands and gives it in the unit the list of parts uses. */
const lastPrice = (orders: readonly PurchaseOrder[], part: Part): Price | null => orders
  .filter((o) => o.status !== "draft" && o.status !== "cancelled").toSorted((a, b) => (b.ordered_on ?? "").localeCompare(a.ordered_on ?? "") || b.id.localeCompare(a.id))
  .flatMap((o) => o.lines.filter((l) => l.item === part.item && (l.unit === undefined || part.unit === undefined || l.unit === part.unit)).map((l) => ({ value: l.unit_price, currency: o.currency })))[0] ?? null;

/** A product that can be costed: its approved list of parts and the latest price of each. */
interface Sheet { readonly product: string; readonly minutes: number; readonly parts: readonly { readonly bought: number; readonly price: Price }[] }
const productsWithParts = (f: Facts): readonly string[] => distinct(valuesOf(f, BillOfMaterials).filter((b) => b.status === "approved").map((b) => b.product));
/** The sheet of one product, or what it lacks. */
const sheetOf = (f: Facts, product: string): Sheet | string => {
  const plan = planFor(f, product), orders = valuesOf(f, PurchaseOrder);
  if (!plan) return `${product} has no list of parts in use yet`;
  if (plan.assembly_minutes === undefined) return `the list of parts of ${product} gives no minutes of work`;
  const priced = plan.lines.map((part) => ({ part, price: lastPrice(orders, part), left: 1 - (part.scrap_rate ?? 0) })), lacks = priced.filter((x) => !x.price || x.left <= 0);
  if (lacks.length) return `no order gives the price of ${listed(lacks.map((x) => x.part.item))}, which ${product} is made of`;
  return { product, minutes: plan.assembly_minutes, parts: priced.flatMap(({ part, price, left }) => price ? [{ bought: part.quantity / (plan.makes ?? 1) / left, price }] : []) };
};

/** How many minutes one of a driver stands for, or null for a driver that counts no time. One that does not say is taken to count minutes. */
const minutesIn = (unit: string | undefined): number | null => unit === undefined || /^min(ute)?s?$/i.test(unit) ? 1 : /^h(ou)?rs?$|^h$/i.test(unit) ? 60 : null;
interface Overhead { readonly perMinute: ReadonlyMap<string, number>; readonly left: readonly string[] }
/** What one minute of work carries of last month's shared costs, by currency, and the accounts that cannot be shared so. */
const overheadIn = (f: Facts, month: string): Overhead => {
  const perMinute = new Map<string, number>(), left: string[] = [], postings = postingsOf(f).filter((p) => p.month === month);
  for (const a of valuesOf(f, LedgerAccount).filter((x) => x.account_type === "expense" && x.cost_driver)) {
    const costs = postings.filter((p) => p.account === a.id), counts = countsIn(f, a.cost_driver ?? "", month), minutes = minutesIn([...counts.values()][0]?.unit), total = countOfAll(counts);
    if (!costs.length) continue;
    if (total === null || total === 0 || minutes === null) { left.push(a.id); continue; }
    for (const currency of currenciesOf(...costs)) perMinute.set(currency, (perMinute.get(currency) ?? 0) + net(costs.filter((p) => p.currency === currency)) / (total * minutes));
  }
  return { perMinute, left };
};

const work = (f: Facts): Worked => {
  const month = lastMonth(f.today), hour = hourOfWork(lastPayroll(valuesOf(f, PayRun))), sheets = productsWithParts(f).map((p) => sheetOf(f, p)), ready = sheets.filter((s) => typeof s !== "string");
  const shared = valuesOf(f, LedgerAccount).length > 0 && valuesOf(f, JournalEntry).length > 0 ? overheadIn(f, month) : null;
  const mixed: string[] = [];
  const costed = forEach(ready.map((s) => s.product), (product) => {
    const sheet = ready.find((s) => s.product === product), price = priceOf(f, product);
    if (!sheet) return { figures: {}, notes: [] };
    const bought = currenciesOf(...sheet.parts.map((p) => p.price)), currencies = distinct([...bought, hour?.currency, ...(shared?.perMinute.keys() ?? []), price?.currency]);
    if (bought.length > 1) mixed.push(product);
    return forEach(currencies, (currency) => {
      const materials = bought.length === 1 && bought[0] === currency ? sum(sheet.parts.map((p) => p.bought * p.price.value)) : null, labour = hour?.currency === currency ? hour.cost * sheet.minutes / 60 : null;
      // Without a cost in this currency there is no share of it. In the only currency there is, that share is nothing.
      const overhead = shared === null ? null : (shared.perMinute.get(currency) ?? (currencies.length === 1 ? 0 : null)), share = overhead === null ? null : overhead * sheet.minutes;
      const whole = materials !== null && labour !== null && share !== null && price?.currency === currency;
      return { notes: [], figures: {
        "The materials in one unit, waste included, at the latest price": materials,
        "The cost of the work in one unit, employer taxes included": labour,
        "The share of overhead in one unit, by the minutes of work it takes": share,
        "The profit on one unit": whole ? price.value - materials - labour - share : null,
      } };
    });
  }, sheets.length);
  const unpriced = ready.filter((s) => !priceOf(f, s.product)).map((s) => s.product), spent = new Set(postingsOf(f).filter((p) => p.month === month).map((p) => p.account)), undriven = valuesOf(f, LedgerAccount).filter((a) => a.account_type === "expense" && !a.cost_driver && spent.has(a.id)).map((a) => a.id);
  return { figures: costed.figures, notes: [
    ...costed.notes,
    ...sheets.flatMap((s) => typeof s === "string" ? [`There is no sheet for one product, because ${s}.`] : []),
    ...(mixed.length ? [`The materials of ${listed(mixed)} are bought in more than one currency, so they are not added up.`] : []),
    ...(hour === null ? ["No finished payroll gives the hours behind the pay, so this is the cost before the work."] : hour.without > 0 ? [`The cost of an hour of work leaves out ${hour.without} people whose pay up to ${hour.until} names no hours.`] : []),
    ...(shared === null ? ["No shared cost is known, so this is the cost before overhead."] : shared.left.length ? [`Nobody counted in time what drives ${listed(shared.left)}, so it is not in the overhead.`] : []),
    ...(undriven.length ? [`Nothing says what drives ${listed(undriven)}, so it is not in the overhead.`] : []),
    ...(unpriced.length ? [`No price list in use has a price for ${listed(unpriced)}, so there is no profit to show.`] : []),
  ] };
};

const drives = (f: Facts): readonly string[] => valuesOf(f, LedgerAccount).flatMap((a) => a.cost_driver ? [a.cost_driver] : []);
export const productCost = {
  entry: both(
    needs(BillOfMaterials, "an approved list of parts with the minutes of work it takes", (_plans, f) => productsWithParts(f).some((p) => planFor(f, p)?.assembly_minutes !== undefined)),
    needs(PurchaseOrder, "an order that gives the price of each material", (_orders, f) => productsWithParts(f).some((p) => typeof sheetOf(f, p) !== "string")),
    needs(PayRun, "a payroll with the hours behind the pay", (runs) => { const last = lastPayroll(runs); return !last || hourOfWork(last) !== null; }),
    needsIfAny(LedgerAccount, "what drives the shared costs", (accounts) => accounts.some((a) => a.cost_driver)),
    { ...needs(MetricReading, "a count of what drives the shared costs, for each product"), holds: (f: Facts) => { const by = drives(f), counts = valuesOf(f, MetricReading).filter(isActual); return counts.some((r) => r.entity && (!by.length || by.includes(r.metric))) || (counts.length > 0 && !by.length); } },
  ),
  exit: figuresOf("each product that can be costed has its sheet", [BillOfMaterials, PurchaseOrder, PayRun, LedgerAccount, JournalEntry, MetricReading, PriceList], work),
};
