// What one unit cost against what it was planned to cost (9.1.3.5). A batch is held against the list of parts it was
// built to, also when that list has been retired since. How much of the difference comes from the price of the materials
// follows from the plan only for a product made of one material, so it is said for those alone.
import { both, type Facts } from "../../../../../engine/program/program.ts";
import { BillOfMaterials } from "../../../../../records/types/bill-of-materials.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { ProductionOrder } from "../../../../../records/types/production-order.record.ts";
import { billLines, booksArePosted, currenciesOf, isOver, limitOn, monthAfter, monthOf, net, outlay, planFor, postingsOf, type Posting } from "../../books.ts";
import { lastMonth } from "../../../the-books.ts";
import { byName, distinct, figuresOf, known, needs, needsIfAny, tidy, type Worked } from "../../figures.ts";
import { listed, sum } from "../../../figures-and-words.ts";
import { valuesOf } from "../../../records-of-a-run.ts";

/** The limit of the budget policy this activity reads, by its id: how large a difference on one unit may be. */
export const UNIT_LIMIT = "unit-difference";
/** How many months the report looks back. */
const RECENT = 12;

/** One finished batch with the good units somebody counted and the plan it was built to. */
interface Batch { readonly product: string; readonly month: string; readonly units: number; readonly plan: BillOfMaterials | undefined }
const finished = (f: Facts): readonly ProductionOrder[] => valuesOf(f, ProductionOrder).filter((o) => o.status === "completed" && o.finished_at !== undefined);
const batchesOf = (f: Facts): readonly Batch[] => {
  const plans = new Map(valuesOf(f, BillOfMaterials).map((b) => [b.id, b]));
  return finished(f).flatMap((o) => o.produced === undefined || o.finished_at === undefined ? [] : [{ product: o.product, month: monthOf(o.finished_at), units: o.produced, plan: o.bill_of_materials === undefined ? planFor(f, o.product) : plans.get(o.bill_of_materials) }]);
};

interface UnitCost { readonly planned: number; readonly actual: number; readonly currency: string }
/** The planned and the actual cost of one good unit of a product in a month, or why the two cannot be compared. */
const unitCost = (batches: readonly Batch[], costs: readonly Posting[], product: string, month: string): UnitCost | string => {
  const made = batches.filter((b) => b.product === product && b.month === month), units = sum(made.map((b) => b.units)), planned = made.flatMap((b) => b.plan?.unit_cost ? [{ ...b.plan.unit_cost, units: b.units }] : []);
  const spent = costs.filter((p) => p.product === product && p.month === month), [currency, ...more] = currenciesOf(...planned, ...spent);
  if (units === 0) return `${product} had no good unit in ${month}`;
  if (planned.length < made.length || currency === undefined) return `the plan of ${product} for ${month} gives no cost`;
  if (more.length) return `the plan and the cost of ${product} for ${month} are in more than one currency`;
  const actual = net(spent);
  return actual > 0 ? { currency, planned: sum(planned.map((p) => p.value * p.units)) / units, actual: actual / units } : `${product} was made in ${month} and no cost names it`;
};

/** What the price of its one material added to one unit of a product, or null when it is made of several or no bill gives a price. */
const fromPrice = (f: Facts, batches: readonly Batch[], product: string, month: string): number | null => {
  const made = batches.filter((b) => b.product === product && b.month === month), units = sum(made.map((b) => b.units)), plan = made.at(-1)?.plan, [part, ...others] = plan?.lines ?? [];
  if (!plan?.unit_cost || !part || others.length || units === 0) return null;
  const { value, currency } = plan.unit_cost, each = value * (plan.makes ?? 1) * (1 - (part.scrap_rate ?? 0)) / part.quantity;
  const bought = billLines(f, "received").filter((l) => l.month === month && !l.credits && l.currency === currency && l.description.trim().toLowerCase() === part.item.toLowerCase());
  return bought.length && bought.every((l) => l.price !== undefined && l.quantity !== undefined) ? tidy(sum(bought.map((l) => ((l.price ?? 0) - each) * (l.quantity ?? 0))) / units) : null;
};

const work = (f: Facts): Worked => {
  const month = lastMonth(f.today), costs = outlay(f), batches = batchesOf(f), months = distinct(batches.map((b) => b.month)).filter((m) => m <= month && m > monthAfter(month, -RECENT));
  const at = (product: string, m: string): UnitCost | null => { const c = unitCost(batches, costs, product, m); return typeof c === "string" ? null : c; };
  const products = distinct(batches.filter((b) => months.includes(b.month)).map((b) => b.product)), madeNow = distinct(batches.filter((b) => b.month === month).map((b) => b.product));
  const units = known(byName(products, (p) => at(p, month))), prices = known(byName(products, (p) => fromPrice(f, batches, p, month)));
  const limit = limitOn(valuesOf(f, Policy), UNIT_LIMIT, f.today), usable = limit === "unclear" ? null : limit;
  const judged = usable && Object.entries(units).map(([product, u]) => ({ product, over: isOver(usable, tidy(u.actual - u.planned), u.planned, u.currency) }));
  const moved = known(byName(products, (p) => { const differences = known(byName(months, (m) => { const c = at(p, m); return c && c.actual - c.planned; })); return Object.keys(differences).length ? differences : null; }));
  const uncounted = finished(f).filter((o) => o.produced === undefined).map((o) => o.id), currencies = distinct(Object.values(units).map((u) => u.currency));
  return {
    figures: {
      // With costs in one currency no unit has to say which.
      "The planned and the actual cost of one unit": Object.fromEntries(Object.entries(units).map(([p, { currency, ...u }]) => [p, currencies.length > 1 ? { ...u, currency } : u])),
      "The part of the difference on one unit that comes from prices, for a product made of one material": products.length && !Object.keys(prices).length ? null : prices,
      "Which products are off by more than the limit on one unit": judged === null || judged.some((j) => j.over === null) ? null : judged.filter((j) => j.over).map((j) => j.product),
      "How the difference has moved over recent periods": moved,
    },
    notes: [
      ...madeNow.flatMap((p) => { const c = unitCost(batches, costs, p, month); return typeof c === "string" ? [`One product is not compared, because ${c}.`] : []; }),
      ...(uncounted.length ? [`Nobody counted the good units of ${listed(uncounted)}, so they are left out.`] : []),
      ...(usable ? judged?.some((j) => j.over === null) ? ["The limit is in another currency than the cost, so no product is marked."] : [] : ["No budget policy sets a limit on one unit, so every difference is shown and none is marked."]),
      ...(products.length && !Object.keys(prices).length ? ["No supplier's bill shows the price part of the difference."] : []),
    ],
  };
};

export const unitCostDifference = {
  entry: both(
    needs(BillOfMaterials, "the planned cost of one unit", (plans) => plans.some((b) => b.unit_cost)),
    needs(ProductionOrder, "how many good units were made", (_orders, f) => !finished(f).length || finished(f).some((o) => o.produced !== undefined)),
    booksArePosted,
    // Entries that were all taken back leave no cost, and the report then shows none.
    { ...needs(JournalEntry, "costs in the ledger that name the product they were for"), holds: (f: Facts) => { const all = postingsOf(f), made = new Set(finished(f).map((o) => o.product)); return !all.length || !made.size || all.some((p) => p.amount > 0 && p.product !== undefined && made.has(p.product)); } },
    needsIfAny(Policy, `the limit ${UNIT_LIMIT} of the budget policy gives an amount or a share`, (policies, f) => limitOn(policies, UNIT_LIMIT, f.today) !== "unclear"),
  ),
  exit: figuresOf("each batch is compared with its plan", [BillOfMaterials, ProductionOrder, JournalEntry, Invoice, Policy, LedgerAccount], work),
};
