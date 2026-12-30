// 9.1.3.6: February's profit on chairs and stools and in two shops. The rent names neither, and is shared by sales.
// A profit after shared costs still has to add up to the profit in the statement.
import { FinancialStatement } from "../../../../records/types/financial-statement.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../records/types/ledger-account.record.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const SALES = "Sales of each product, and the change from the period before", PROFIT = "Profit on each product and in each unit after shared costs split by sales, in money and as a share of sales", ADDS_UP = "Whether the parts add up to the profit of the whole business";
const usd = (value: number) => ({ value, currency: "USD" });
/** February, with the materials for the south shop's stools, which can fail to say what they were for. */
const february = (stoolCost: number, named = true) => [
  { account: "test-sales", credit: usd(4000), product: "test-chair", org_unit: "test-north" }, { account: "test-sales", credit: usd(2000), product: "test-chair", org_unit: "test-south" }, { account: "test-sales", credit: usd(2000), product: "test-stool", org_unit: "test-south" },
  { account: "test-materials", debit: usd(2000), product: "test-chair", org_unit: "test-north" }, { account: "test-materials", debit: usd(1000), product: "test-chair", org_unit: "test-south" }, { account: "test-materials", debit: usd(stoolCost), ...(named ? { product: "test-stool", org_unit: "test-south" } : {}) },
  { account: "test-rent", debit: usd(800) }, { account: "test-bank", debit: usd(4200 - stoolCost) },
];
const sold = (chairs: number, stools: number, named = true) => [{ description: "Test chairs", line_amount: usd(chairs), ...(named ? { product: "test-chair" } : {}) }, { description: "Test stools", line_amount: usd(stools), product: "test-stool" }];
const bill = (id: string, issue_date: string, chairs: number, stools: number): Rec => rec(Invoice, { id, direction: "issued", status: "issued", customer: "test-buyer", issue_date, currency: "USD", lines: sold(chairs, stools), payable_amount: usd(chairs + stools) });
const account = (id: string, code: string, account_type: "asset" | "income" | "expense", cost_driver?: string): Rec => rec(LedgerAccount, { id, status: "active", code, name: `Test ${id.slice(5)}`, account_type, ...(cost_driver ? { cost_driver } : {}) });
const profitLine = (value: number, explanation?: string) => [{ line: "Profit", amount: usd(value), prior_amount: usd(2400), ...(explanation ? { explanation } : {}) }];
const business: readonly Rec[] = [
  rec(JournalEntry, { id: "test-february", status: "issued", entry_date: "2026-02-28", period: "2026-02", lines: february(1300) }),
  bill("test-bill-january", "2026-01-20", 5000, 2500), bill("test-bill-february", "2026-02-20", 6000, 2000),
  rec(FinancialStatement, { id: "test-february-profit", kind: "profit-or-loss", status: "approved", period_start: "2026-02-01", period_end: "2026-02-28", currency: "USD", figures: profitLine(2900, "More chairs were sold") }),
  account("test-sales", "4000", "income"), account("test-materials", "5000", "expense"), account("test-rent", "6000", "expense", "sales"), account("test-bank", "1000", "asset"),
];
const sales = { "test-chair": { sales: 6000, change: 1000 }, "test-stool": { sales: 2000, change: -500 } };
const p = (profit: number, share: number) => ({ profit, share }), chair = p(2400, 0.4), north = p(1600, 0.4);
const profit = { products: { "test-chair": chair, "test-stool": p(500, 0.25) }, units: { "test-north": north, "test-south": p(1300, 0.325) } };
// Before the rent: chairs 3000, stools 700, north 2000, south 1700.
const unshared = { products: { "test-chair": p(3000, 0.5), "test-stool": p(700, 0.35) }, units: { "test-north": p(2000, 0.5), "test-south": p(1700, 0.425) } };
const adds = (products: number, not_named: number, statement = 2900) => ({ products, not_named, statement, agrees: products + not_named === statement });
const says = (s: unknown, f: unknown, a: unknown) => ({ leaves: [], says: { [SALES]: s, [PROFIT]: f, [ADDS_UP]: a } });

export const example: Example = {
  business,
  then: says(sales, profit, adds(2900, 0)),
  missing: [
    { input: JournalEntry, set: null }, { input: FinancialStatement, set: null }, { input: LedgerAccount, set: null },
    { input: Invoice, set: null, then: says({ "test-chair": { sales: 6000, change: null }, "test-stool": { sales: 2000, change: null } }, profit, adds(2900, 0)) },
  ],
  notGoodEnough: [
    { input: JournalEntry, set: { lines: february(1300, false) }, when: "one cost names no product and no unit", then: says(sales, { products: { "test-chair": chair, "test-stool": p(1800, 0.9) }, units: { "test-north": north, "test-south": p(2600, 0.65) } }, adds(4200, -1300)) },
    // Both months get these lines, so nothing changed between them.
    { input: Invoice, set: { lines: sold(6000, 2000, false) }, when: "one line names no product", then: says({ "other sales": { sales: 6000, change: 0 }, "test-stool": { sales: 2000, change: 0 } }, profit, adds(2900, 0)) },
    { input: FinancialStatement, set: { figures: profitLine(2900) }, when: "the profit moved and nothing says why" },
    { input: LedgerAccount, set: { cost_driver: undefined }, when: "the rent has no basis for sharing", then: says(sales, unshared, adds(3700, -800)) },
  ],
  changed: [
    { input: JournalEntry, set: { lines: february(1700) }, then: says(sales, { products: { "test-chair": chair, "test-stool": p(100, 0.05) }, units: { "test-north": north, "test-south": p(900, 0.225) } }, adds(2500, 0)) },
    { input: Invoice, set: { lines: sold(6500, 1500) }, then: says({ "test-chair": { sales: 6500, change: 0 }, "test-stool": { sales: 1500, change: 0 } }, profit, adds(2900, 0)) },
    { input: FinancialStatement, set: { figures: profitLine(3100, "More chairs were sold") }, then: says(sales, profit, adds(2900, 0, 3100)) },
    { input: LedgerAccount, set: { cost_driver: "test-visits" }, then: says(sales, unshared, adds(3700, -800)) },
  ],
  takenBack: [
    { input: JournalEntry, set: { status: "void" }, then: says(sales, { products: {}, units: {} }, adds(0, 0)) },
    { input: Invoice, set: { status: "void" }, then: says({}, profit, adds(2900, 0)) },
    { input: FinancialStatement, set: { status: "retired" }, then: says(sales, profit, null) },
    { input: LedgerAccount, set: { status: "retired" }, then: says(sales, profit, adds(2900, 0)) },
  ],
};
