// Which product to make first with the hours there are (9.1.5.4). Code weighs each product put first, up to what the
// forecast says will sell, and asks the owner of the products for the one that adds the most profit. The owner decides.
//
// A request is named by the product to put first, so the same wish never gives two. One that was answered stands. When
// the best choice turns round before anybody answered, the old request is proposed as withdrawn and a new one is raised.
import { create, modifyRaised } from "../../../../../engine/program/acts.ts";
import { requestIdFor } from "../../../../../engine/program/import.ts";
import { both, task, type Facts, type Rec } from "../../../../../engine/program/program.ts";
import { BillOfMaterials } from "../../../../../records/types/bill-of-materials.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { PriceList } from "../../../../../records/types/price-list.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { ShiftSchedule } from "../../../../../records/types/shift-schedule.record.ts";
import { accountTypesOrGuess, currenciesOf, isMonth, lastMonth, monthOf, planFor, postingsOf, priceOf, profitOf, type Posting } from "../../books.ts";
import { byName, distinct, figuresOf, forEach, listed, needs, recordsOf, sum, tidy, together, type Worked } from "../../figures.ts";
import { BASE, casesOf, unitsOf, type Case } from "../product-plans.ts";

const ACTIVITY = "9.1.5.4";

const liveOf = (f: Facts): readonly Product[] => recordsOf(f, Product).filter((p) => p.status === "live").toSorted((a, b) => a.id.localeCompare(b.id));
/** What the ledger says was sold last month: what stands on accounts that earn, for a customer or of a product. */
const salesOf = (f: Facts): readonly Posting[] => { const all = postingsOf(f), typeOf = accountTypesOrGuess(f, all); return all.filter((p) => p.month === lastMonth(f) && typeOf(p) === "income" && (p.customer || p.product)); };

/** How long one unit takes in hours, and what its materials cost, from the list of parts it is made to. */
const makingOf = (f: Facts, product: string): { readonly hours: number; readonly cost: number; readonly currency: string } | null => {
  const plan = planFor(f, product);
  return plan?.unit_cost && plan.assembly_minutes ? { hours: plan.assembly_minutes / 60, cost: plan.unit_cost.value, currency: plan.unit_cost.currency } : null;
};

/** The hours people are scheduled to work, in the first month from today that has any. Null when no approved schedule gives hours. */
const hoursAhead = (f: Facts): { readonly month: string; readonly hours: number } | null => {
  const shifts = recordsOf(f, ShiftSchedule).filter((s) => s.status === "approved").flatMap((s) => s.shifts ?? []).filter((s) => monthOf(s.starts) >= monthOf(f.today)), month = shifts.map((s) => monthOf(s.starts)).toSorted()[0];
  return month === undefined ? null : { month, hours: sum(shifts.filter((s) => monthOf(s.starts) === month).map((s) => Math.max(0, Date.parse(s.ends) - Date.parse(s.starts)) / 3_600_000)) };
};

/** What a case says will sell in a month. One that names no such month gives its last month before it, or else its first. */
const soldIn = (c: Case, month: string): number | null => {
  const months = distinct(c.lines.filter((l) => l.quantity !== undefined).map((l) => l.period)).filter(isMonth), at = months.findLast((m) => m <= month) ?? months[0];
  return at === undefined ? null : unitsOf(c.lines.filter((l) => l.period === at));
};
/** The most of a product customers are expected to buy: the base case, or the lowest case when the forecast has run out. Null when no forecast says. */
const demandFor = (f: Facts, product: string, month: string): number | null => {
  const cases = casesOf(f, product, ["demand", "sales"]), base = cases.find((c) => c.scenario === BASE && c.ends >= f.today), said = (base ? [base] : cases).flatMap((c) => soldIn(c, month) ?? []);
  return said.length ? Math.min(...said) : null;
};

/** One product as the choice weighs it. */
interface Weighed { readonly id: string; readonly name: string; readonly currency: string; readonly hours: number; /** What one unit earns after materials. */ readonly earns: number; readonly perHour: number; /** Units sold last month. */ readonly now: number }
interface Mix {
  readonly products: readonly Weighed[]; /** Live products nothing could be worked out for. */ readonly leftOut: readonly string[];
  readonly hours: ReturnType<typeof hoursAhead>; /** What putting each product first changes profit by. */ readonly gains: ReadonlyMap<string, number>; readonly unforecast: readonly string[];
}
const weigh = (f: Facts, sales: readonly Posting[], product: Product): Weighed | null => {
  const { id, name } = product, making = makingOf(f, id), price = priceOf(f, id), mine = sales.filter((p) => p.product === id);
  if (!making || !price || price.value === 0 || price.currency !== making.currency || mine.some((p) => p.currency !== price.currency)) return null;
  const earns = price.value - making.cost;
  return { id, name, currency: price.currency, hours: making.hours, earns, perHour: tidy(earns / making.hours), now: profitOf(mine) / price.value };
};
/** The products weighed together. Only those in one currency can be, so the currency most of them are priced in is taken. */
const mixOf = (f: Facts): Mix => {
  const live = liveOf(f), sales = salesOf(f), all = live.flatMap((p) => weigh(f, sales, p) ?? []), size = (c: string): number => all.filter((p) => p.currency === c).length;
  const currency = currenciesOf(...all).toSorted((a, b) => size(b) - size(a))[0], products = all.filter((p) => p.currency === currency), hours = hoursAhead(f), most = new Map(products.map((p) => [p.id, hours && demandFor(f, p.id, hours.month)]));
  const today = sum(products.map((p) => p.now * p.earns));
  /** The profit of making one product first and then the others, best earner for an hour first, until the hours are used up. */
  const first = (one: Weighed): number => {
    let left = hours?.hours ?? 0, earned = 0;
    for (const p of [one, ...products.filter((x) => x !== one && x.earns > 0).toSorted((a, b) => b.perHour - a.perHour)]) {
      const units = Math.min(most.get(p.id) ?? p.now, Math.floor(tidy(left / p.hours)));
      left -= units * p.hours;
      earned += units * p.earns;
    }
    return tidy(earned - today);
  };
  return { products, hours, leftOut: live.filter((p) => !products.some((x) => x.id === p.id)).map((p) => p.id), gains: new Map(hours ? products.map((p) => [p.id, first(p)]) : []), unforecast: hours ? products.filter((p) => most.get(p.id) === null).map((p) => p.id) : [] };
};

/** An amount as a person reads it in a sentence. */
const inWords = (amount: number, currency: string): string => `${Number(amount.toFixed(2))} ${currency}`;
/** What to ask the owner of the products for, `null` when no choice gains anything, and `"unknown"` when the choices could not all be weighed. */
const wish = (f: Facts): { readonly first: string; readonly about: string; readonly basis: string[] } | null | "unknown" => {
  const { products, leftOut, gains, hours } = mixOf(f), gain = (p: Weighed): number => gains.get(p.id) ?? 0;
  if (liveOf(f).length > 0 && (!hours || leftOut.length)) return "unknown";
  const [best, ...others] = products.toSorted((a, b) => gain(b) - gain(a) || b.perHour - a.perHour || a.id.localeCompare(b.id));
  if (!best || !others.length || Number(gain(best).toFixed(2)) <= 0) return null;
  const hour = [best, ...others].map((p) => `${inWords(p.perHour, p.currency)} on ${p.name}`);
  return { first: best.id, basis: products.map((p) => `product/${p.id}`), about: `Make ${best.name} before ${listed(others.map((p) => p.name))}. An hour of work earns ${listed(hour)}. Making ${best.name} first, up to what is forecast, would raise profit by ${inWords(gain(best), best.currency)}.` };
};

const ownOf = (f: Facts): readonly Request[] => recordsOf(f, Request).filter((r) => r.from === ACTIVITY).toSorted((a, b) => (a.raised ?? "").localeCompare(b.raised ?? "") || a.id.localeCompare(b.id));
/** The request a wish belongs to. A wish that was withdrawn, or answered before another one was granted, is asked again under the next number. */
const requestFor = (f: Facts, first: string): { readonly id: string; readonly there: Request | undefined } => {
  const own = ownOf(f), id = requestIdFor(Product, `${first}-first`), same = own.filter((r) => r.id === id || (r.id.startsWith(`${id}-`) && /^\d+$/.test(r.id.slice(id.length + 1)))), there = same.at(-1);
  const isOver = there !== undefined && there.status !== "requested" && (there.status === "withdrawn" || own.some((r) => r.status === "approved" && !same.includes(r) && (r.raised ?? "") > (there.raised ?? "")));
  return isOver ? { id: `${id}-${same.length + 1}`, there: undefined } : { id: there?.id ?? id, there };
};
const isCurrent = (r: Request, w: { readonly about: string; readonly basis: readonly string[] }): boolean => r.about === w.about && JSON.stringify(r.basis ?? []) === JSON.stringify(w.basis);

const work = (f: Facts): Worked => {
  const sales = salesOf(f), { products, leftOut, hours, gains, unforecast } = mixOf(f);
  const shares = forEach(currenciesOf(...sales), (currency) => {
    const own = sales.filter((p) => p.currency === currency), all = profitOf(own), share = (nameOf: (_p: Posting) => string | undefined) => byName(distinct(own.map(nameOf)), (name) => all === 0 ? null : profitOf(own.filter((p) => nameOf(p) === name)) / all);
    return { notes: [], figures: { "Each product's and each customer's share of sales today": { products: share((p) => p.product), customers: share((p) => p.customer) } } };
  });
  return together(shares, {
    figures: {
      "What each product earns after materials for one hour of the time that runs short": hours && Object.fromEntries(products.map((p) => [p.id, p.perHour])),
      "What making each product first, up to what is forecast, would change profit by": hours && Object.fromEntries(gains),
    },
    notes: [
      ...(hours ? [] : ["No approved schedule gives hours from this month on, so time was not weighed and no change of mix is asked for."]),
      ...(leftOut.length ? [`${listed(leftOut)} could not be weighed, for want of a price, a cost or a time in one currency, so no change of mix is asked for.`] : []),
      ...(unforecast.length ? [`No approved forecast gives the units of ${listed(unforecast)} by month, so no more of it is planned than was sold last month.`] : []),
    ],
  });
};

/** What is still to be done about the request. One that waits for a person's answer or withdrawal is not this activity's to finish. */
const stillToDo = (f: Facts): string | null => {
  const w = wish(f);
  if (w === null || w === "unknown") return null;
  const { there } = requestFor(f, w.first);
  return !there ? `nobody was asked to make ${w.first} first` : there.status === "requested" && !isCurrent(there, w) ? `the request to make ${w.first} first does not say what the figures say` : null;
};

const READS = [Product, JournalEntry, Forecast, BillOfMaterials, ShiftSchedule, PriceList, LedgerAccount] as const;
const [, ...BESIDES] = READS;
/** Whether what `ok` asks is known for at least one product on sale. With none on sale there is nothing to ask it for. */
const forSome = (f: Facts, ok: (_id: string) => boolean): boolean => { const live = liveOf(f); return !live.length || live.some((p) => ok(p.id)); };

export const productMix = {
  entry: both(
    needs(Product, "a product that says whether it is on sale", (products) => products.some((p) => p.status !== undefined)),
    needs(JournalEntry, "last month's sales, each naming its product", (_entries, f) => { const sales = salesOf(f); return sales.length > 0 && sales.every((p) => p.product); }),
    needs(Forecast, "a forecast of what customers will buy"),
    needs(BillOfMaterials, "how long one takes to make and what its materials cost", (_plans, f) => forSome(f, (id) => makingOf(f, id) !== null)),
    needs(ShiftSchedule, "an approved schedule of the working hours", (schedules) => schedules.some((s) => s.status === "approved")),
    needs(PriceList, "what a product on sale sells for", (_prices, f) => forSome(f, (id) => priceOf(f, id) !== undefined)),
  ),
  exit: figuresOf("the owner of the products was asked for the mix that earns the most", [...READS, Request], work, stillToDo),
  tasks: {
    "9.1.5.4.N1": task.code.compute({
      title: "Ask the owner of the products to make the best one first", act: create(Request), reads: [Product], mayRead: [...BESIDES, Request],
      compute: (f) => {
        const w = wish(f);
        if (w === null || w === "unknown") return [];
        const { id, there } = requestFor(f, w.first);
        return there ? [] : [{ id, value: { id, wants: Product.id, about: w.about, from: ACTIVITY, basis: w.basis, raised: f.today, status: "requested" } }];
      },
    }),
    "9.1.5.4.N2": task.code.compute({
      title: "Bring an open request up to date, and withdraw one that no longer holds", act: modifyRaised(Request, ["about", "basis", "status"]), reads: [Product], mayRead: [...BESIDES, Request],
      compute: (f) => {
        const w = wish(f), open = ownOf(f).filter((r) => r.status === "requested");
        if (w === "unknown") return [];
        const id = w && requestFor(f, w.first).id;
        return open.flatMap((r): readonly Rec[] => r.id !== id ? [{ id: r.id, value: { ...r, status: "withdrawn" as const } }] : w && !isCurrent(r, w) ? [{ id: r.id, value: { ...r, about: w.about, basis: w.basis } }] : []);
      },
    }),
  },
};
