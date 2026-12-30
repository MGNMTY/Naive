// What each customer and each product earned last month (9.1.5.1). A loss is real when it is there before any fixed cost is
// shared out. One that only appears after the split comes from the split, and dropping the customer would not save it.
import { both, type Facts } from "../../../../../engine/program/program.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { Timesheet } from "../../../../../records/types/timesheet.record.ts";
import { accountTypes, billLines, booksArePosted, currenciesOf, hoursWorked, postingsOf, profitOf, type Posting } from "../../books.ts";
import { lastMonth } from "../../../the-books.ts";
import { byName, distinct, figuresOf, forEach, needs, tidy, together, type Worked } from "../../figures.ts";
import { listed, sum } from "../../../figures-and-words.ts";
import { valuesOf } from "../../../records-of-a-run.ts";

const customerOf = (p: Posting): string | undefined => p.customer;
const productOf = (p: Posting): string | undefined => p.product;

const money = (f: Facts): Worked => {
  const month = lastMonth(f.today), typeOf = accountTypes(f), moves = new Set(valuesOf(f, LedgerAccount).filter((a) => a.cost_behaviour === "variable").map((a) => a.id));
  const all = postingsOf(f).filter((p) => p.month === month && (typeOf(p) === "income" || typeOf(p) === "expense")), billed = valuesOf(f, Invoice).some((i) => i.direction === "issued");
  const bills = billLines(f, "issued").filter((l) => l.month === month).map((l) => ({ ...l, to: l.customer ?? "no customer", what: l.product ?? "other sales" }));
  const inCurrency = (currency: string): Worked => {
    const ledger = all.filter((p) => p.currency === currency), lines = bills.filter((l) => l.currency === currency), unnamed = ledger.filter((p) => !p.customer && !p.product && typeOf(p) === "expense");
    const pool = -profitOf(unnamed.filter((p) => !moves.has(p.account))), salesOf = (of: readonly Posting[]): number => profitOf(of.filter((p) => typeOf(p) === "income")), sales = salesOf(ledger);
    const own = (nameOf: typeof customerOf) => byName(distinct(ledger.map(nameOf)), (name) => profitOf(ledger.filter((p) => nameOf(p) === name)));
    const after = (nameOf: typeof customerOf) => byName(distinct(ledger.map(nameOf)), (name) => {
      const mine = ledger.filter((p) => nameOf(p) === name), before = tidy(profitOf(mine)), fixed = tidy(sales === 0 ? 0 : pool * salesOf(mine) / sales), left = tidy(before - fixed);
      return { fixed, left, loss: before < 0 ? "real" : left < 0 ? "from the split" : "none" };
    });
    const soldTo = (customer: string) => { const mine = lines.filter((l) => l.to === customer); return byName(distinct(mine.map((l) => l.what)), (what) => sum(mine.filter((l) => l.what === what).map((l) => l.amount))); };
    return { notes: sales === 0 && pool !== 0 ? ["Nothing was sold in the month, so the fixed cost is shared with nobody."] : [], figures: {
      "Sales to each customer, split by product": billed ? byName(distinct(lines.map((l) => l.to)), soldTo) : null,
      "What each customer and each product leaves after its direct costs": { customers: own(customerOf), products: own(productOf), not_named: -profitOf(unnamed.filter((p) => moves.has(p.account))) },
      "The fixed cost each one carries by its share of sales, and whether a loss is real or comes from the split": { customers: after(customerOf), products: after(productOf) },
    } };
  };
  const unsorted = valuesOf(f, LedgerAccount).filter((a) => a.account_type === "expense" && a.cost_behaviour === undefined && all.some((p) => p.account === a.id && !p.customer && !p.product)).map((a) => a.id);
  const halfNamed = distinct(all.filter((p) => typeOf(p) === "expense" && !p.customer !== !p.product).map((p) => p.account)), worked = forEach(currenciesOf(...all, ...bills), inCurrency);
  return { ...worked, notes: [
    ...worked.notes,
    ...(billed ? [] : ["There are no sales bills, so nothing says what each customer bought."]),
    ...(unsorted.length ? [`Nobody said whether ${listed(unsorted)} moves with sales, so it counts as a fixed cost.`] : []),
    ...(halfNamed.length ? [`Some costs on ${listed(halfNamed)} name a customer or a product and not both, so they count only for the one they name.`] : []),
  ] };
};

const time = (f: Facts): Worked => {
  const worked = hoursWorked(valuesOf(f, Timesheet), lastMonth(f.today)).map((e) => ({ hours: e.hours, billed: e.billable === true, to: e.customer ?? "shared time" }));
  const spent = (customer: string, billed: boolean): number => sum(worked.filter((e) => e.to === customer && e.billed === billed).map((e) => e.hours));
  return { notes: [], figures: { "The time spent on each customer, billed or not": byName(distinct(worked.map((e) => e.to)), (c) => ({ billed: spent(c, true), not_billed: spent(c, false) })) } };
};

export const customerProfit = {
  entry: both(booksArePosted, needs(LedgerAccount, "the list of accounts"), needs(Timesheet, "the hours people wrote down")),
  exit: figuresOf("each customer and each product has its profit", [JournalEntry, Invoice, LedgerAccount, Timesheet], (f) => together(money(f), time(f))),
};
