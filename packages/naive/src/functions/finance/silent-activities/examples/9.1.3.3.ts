// 9.1.3.3: what February's chairs and stools cost to make. January's entries give the stock February starts with.
// Each account says by its reporting line whether it holds stock, materials, pay or overhead.
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../records/types/ledger-account.record.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const STOCK = "Stock at the start and at the end of the period", WENT_IN = "Materials bought, and the pay and overhead that went into what was sold", TOTAL = "Total cost of sales, for the business and for each product, and what is left of sales after it";
const usd = (value: number) => ({ value, currency: "USD" });
/** One month: what is bought into stock, and what the chairs' pay cost, which can fail to name the chair. */
const month = (bought: number, chairPay: number, payNamed = true) => [
  { account: "test-stock", debit: usd(bought) }, { account: "test-suppliers", credit: usd(bought) },
  { account: "test-materials-sold", debit: usd(1500), product: "test-chair" }, { account: "test-materials-sold", debit: usd(1000), product: "test-stool" }, { account: "test-stock", credit: usd(2500) },
  { account: "test-pay", debit: usd(chairPay), ...(payNamed ? { product: "test-chair" } : {}) }, { account: "test-pay", debit: usd(300), product: "test-stool" },
  { account: "test-workshop", debit: usd(250), product: "test-chair" }, { account: "test-workshop", debit: usd(150), product: "test-stool" },
  { account: "test-sales", credit: usd(4000), product: "test-chair" }, { account: "test-sales", credit: usd(2000), product: "test-stool" }, { account: "test-bank", debit: usd(6000 - chairPay - 700) },
];
const account = (id: string, code: string, account_type: "asset" | "liability" | "income" | "expense", taxonomy_element: string): Rec => rec(LedgerAccount, { id, status: "active", code, name: `Test ${id.slice(5)}`, account_type, taxonomy_element });
const bill = (amount: number, account?: string) => [{ description: "Test wood", line_amount: usd(amount), ...(account ? { account } : {}) }];
const business: readonly Rec[] = [
  rec(JournalEntry, { id: "test-january", status: "issued", entry_date: "2026-01-31", period: "2026-01", lines: month(3500, 500) }),
  rec(JournalEntry, { id: "test-february", status: "issued", entry_date: "2026-02-28", period: "2026-02", lines: month(3000, 500) }),
  account("test-stock", "1300", "asset", "us-gaap:InventoryNet"), account("test-bank", "1000", "asset", "us-gaap:Cash"), account("test-suppliers", "2000", "liability", "us-gaap:AccountsPayableCurrent"), account("test-sales", "4000", "income", "us-gaap:Revenues"),
  account("test-materials-sold", "5000", "expense", "us-gaap:CostDirectMaterial"), account("test-pay", "5100", "expense", "us-gaap:CostDirectLabor"), account("test-workshop", "5200", "expense", "us-gaap:CostOfGoodsSoldOverhead"),
  rec(Invoice, { id: "test-wood-bill", direction: "received", status: "issued", supplier: "test-sawmill", issue_date: "2026-02-10", currency: "USD", lines: bill(3000, "test-stock"), payable_amount: usd(3000) }),
];
const stock = { start: 1000, end: 1500 }, went = (materials_bought: number, pay = 800, overhead = 400) => ({ materials_bought, pay, overhead });
const stool = { cost: 1450, left: 550 }, total = { business: { cost: 3700, left: 2300 }, products: { "test-chair": { cost: 2250, left: 1750 }, "test-stool": stool }, no_product: 0 };
const says = (s: unknown, w: unknown, t: unknown) => ({ leaves: [], says: { [STOCK]: s, [WENT_IN]: w, [TOTAL]: t } });

export const example: Example = {
  business,
  then: says(stock, went(3000), total),
  missing: [{ input: JournalEntry, set: null }, { input: LedgerAccount, set: null }, { input: Invoice, set: null, then: says(stock, went(3000), total) }],
  notGoodEnough: [
    // Both months get these lines, so each adds 500 to stock.
    { input: JournalEntry, set: { lines: month(3000, 500, false) }, when: "one pay cost names no product", then: says({ start: 500, end: 1000 }, went(3000), { ...total, products: { "test-chair": { cost: 1750, left: 2250 }, "test-stool": stool }, no_product: 500 }) },
    { input: LedgerAccount, set: { taxonomy_element: undefined }, when: "no account says which reporting line it belongs to" },
    { input: Invoice, set: { lines: bill(3000) }, when: "the bill names no account" },
  ],
  changed: [
    { input: JournalEntry, set: { lines: month(2700, 700) }, then: says({ start: 200, end: 400 }, went(3000, 1000), { ...total, business: { cost: 3900, left: 2100 }, products: { "test-chair": { cost: 2450, left: 1550 }, "test-stool": stool } }) },
    { input: LedgerAccount, set: { taxonomy_element: "us-gaap:OperatingExpenses" }, then: says({ start: 0, end: 0 }, went(0, 0, 0), { business: { cost: 0, left: 6000 }, products: { "test-chair": { cost: 0, left: 4000 }, "test-stool": { cost: 0, left: 2000 } }, no_product: 0 }) },
    { input: Invoice, set: { lines: bill(3400, "test-stock") }, then: says(stock, went(3400), total) },
  ],
  takenBack: [
    { input: JournalEntry, set: { status: "void" }, then: says({ start: 0, end: 0 }, went(3000, 0, 0), { business: { cost: 0, left: 0 }, products: {}, no_product: 0 }) },
    { input: LedgerAccount, set: { status: "retired" }, then: says(stock, went(3000), total) },
    { input: Invoice, set: { status: "void" }, then: says(stock, went(0), total) },
  ],
};
