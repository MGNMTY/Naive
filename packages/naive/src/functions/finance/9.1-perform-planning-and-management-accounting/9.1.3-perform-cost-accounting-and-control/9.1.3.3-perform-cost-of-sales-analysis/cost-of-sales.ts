// What the goods and services of the last month cost to make (9.1.3.3). Each account says by the reporting line it belongs
// to (US GAAP's names) whether it holds stock or a cost of what was sold, and which kind of cost.
import { both, type Facts } from "../../../../../engine/program/program.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { billLines, booksArePosted, currenciesOf, monthOf, net, postingsOf, profitOf, type Posting } from "../../books.ts";
import { lastMonth } from "../../../the-books.ts";
import { byName, distinct, figuresOf, forEach, needs, needsIfAny, tidy, type Worked } from "../../figures.ts";
import { listed, sum } from "../../../figures-and-words.ts";
import { valuesOf } from "../../../records-of-a-run.ts";

/** What an account holds, as this schedule sorts it. `apart` is an income or a cost it leaves out, and `unsorted` a cost that names no reporting line. */
type Holds = "stock" | "materials" | "pay" | "overhead" | "other cost of sales" | "sales" | "apart" | "unsorted";
const COST_OF_SALES: readonly Holds[] = ["materials", "pay", "overhead", "other cost of sales"];
const holdsOf = ({ account_type, taxonomy_element }: LedgerAccount): Holds => {
  if (account_type === "income") return "sales";
  const line = taxonomy_element?.replace(/^.*:/, "") ?? "";
  if (account_type === "asset") return line.startsWith("Inventory") ? "stock" : "apart";
  if (account_type !== "expense") return "apart";
  if (!line) return "unsorted";
  // `CostsAndExpenses` is the total of everything the business spends, and not what the goods cost.
  if (!/^Cost(?!s)/.test(line)) return "apart";
  return line.includes("Material") ? "materials" : line.includes("Labor") ? "pay" : line.includes("Overhead") ? "overhead" : "other cost of sales";
};
const billsOf = (f: Facts, month: string) => billLines(f, "received").filter((l) => l.month === month);

const work = (f: Facts): Worked => {
  const month = lastMonth(f.today), holds = new Map(valuesOf(f, LedgerAccount).map((a) => [a.id, holdsOf(a)])), all = postingsOf(f), is = (...kinds: readonly Holds[]) => (p: { readonly account: string | undefined }) => kinds.includes(holds.get(p.account ?? "") ?? "apart");
  const billed = valuesOf(f, Invoice).some((i) => i.direction === "received"), bills = billsOf(f, month);
  const inCurrency = (currency: string): Worked => {
    const postings = all.filter((p) => p.currency === currency), now = postings.filter((p) => p.month === month), sold = now.filter(is("sales", ...COST_OF_SALES)), stock = postings.filter(is("stock"));
    const cost = (of: readonly Posting[], ...kinds: readonly Holds[]): number => net(of.filter(is(...kinds)));
    const totals = (of: readonly Posting[]) => { const c = tidy(cost(of, ...COST_OF_SALES)); return { cost: c, left: tidy(profitOf(of.filter(is("sales"))) - c) }; };
    const bought = billed ? sum(bills.filter((l) => l.currency === currency && is("stock", "materials")(l)).map((l) => l.amount)) : sum(stock.filter((p) => p.month === month && p.amount > 0).map((p) => p.amount));
    const everything = now.filter(is("sales", "apart", ...COST_OF_SALES));
    return { notes: [], figures: {
      "Stock at the start and at the end of the period": { start: net(stock.filter((p) => monthOf(p.date) < month)), end: net(stock.filter((p) => monthOf(p.date) <= month)) },
      "Materials bought, and the pay and overhead that went into what was sold": { materials_bought: bought, pay: cost(now, "pay"), overhead: cost(now, "overhead") },
      "Total cost of sales, for the business and for each product, and what is left of sales after it": {
        business: totals(now), products: byName(distinct(everything.map((p) => p.product)), (product) => totals(sold.filter((p) => p.product === product))), no_product: cost(now.filter((p) => !p.product), ...COST_OF_SALES),
      },
    } };
  };
  const worked = forEach(currenciesOf(...all.filter(is("stock", "sales", ...COST_OF_SALES)), ...bills.filter(is("stock", "materials"))), inCurrency);
  const unsorted = distinct(all.filter((p) => p.month === month && (is("unsorted")(p) || !holds.has(p.account))).map((p) => p.account || "a blank account")), uncoded = distinct(bills.filter((l) => !l.account).map((l) => l.bill));
  return { ...worked, notes: [
    ...worked.notes,
    ...([...holds.values()].some((h) => COST_OF_SALES.includes(h)) ? [] : ["No account is marked as a cost of what is sold, so nothing says what the goods cost."]),
    ...(unsorted.length ? [`${listed(unsorted)} names no reporting line, so what is posted there is left out.`] : []),
    ...(uncoded.length ? [`${listed(uncoded)} has lines that name no account, so they are not in the materials bought.`] : []),
    ...(billed ? [] : ["There are no suppliers' bills, so the materials bought are the ledger's and were checked against nothing."]),
  ] };
};

export const costOfSales = {
  entry: both(
    booksArePosted,
    needs(LedgerAccount, "the list of accounts, with the reporting line each belongs to", (accounts) => accounts.some((a) => a.taxonomy_element)),
    needsIfAny(Invoice, "the suppliers' bills name an account", (_bills, f) => { const lines = billsOf(f, lastMonth(f.today)); return !lines.length || lines.some((l) => l.account); }),
  ),
  exit: figuresOf("what was sold has its cost", [JournalEntry, LedgerAccount, Invoice], work),
};
