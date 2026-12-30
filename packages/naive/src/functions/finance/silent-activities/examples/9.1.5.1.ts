// 9.1.5.1: one buyer earns well, and the other only looks like a loss once the rent is shared out by sales.
// A loss is real when it is there before any fixed cost is shared.
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../records/types/ledger-account.record.ts";
import { Timesheet } from "../../../../records/types/timesheet.record.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const SALES = "Sales to each customer, split by product", LEFT = "What each customer and each product leaves after its direct costs", TIME = "The time spent on each customer, billed or not";
const FIXED = "The fixed cost each one carries by its share of sales, and whether a loss is real or comes from the split";
const usd = (value: number) => ({ value, currency: "USD" });
/** February, with what the small buyer's stools cost, which can fail to say whom and what it was for. */
const february = (smallCost: number, named = true) => [
  { account: "test-sales", credit: usd(6000), customer: "test-big", product: "test-chair" }, { account: "test-sales", credit: usd(1000), customer: "test-big", product: "test-stool" }, { account: "test-sales", credit: usd(1000), customer: "test-small", product: "test-stool" },
  { account: "test-materials", debit: usd(3000), customer: "test-big", product: "test-chair" }, { account: "test-materials", debit: usd(900), customer: "test-big", product: "test-stool" },
  { account: "test-materials", debit: usd(smallCost), ...(named ? { customer: "test-small", product: "test-stool" } : {}) }, { account: "test-rent", debit: usd(1600) }, { account: "test-bank", debit: usd(2500 - smallCost) },
];
const sold = (...lines: readonly (readonly [number, string?])[]) => lines.map(([amount, product]) => ({ description: "Test furniture", line_amount: usd(amount), ...(product ? { product } : {}) }));
const bill = (id: string, customer: string, total: number, lines: ReturnType<typeof sold>): Rec => rec(Invoice, { id, direction: "issued", status: "issued", customer, issue_date: "2026-02-20", currency: "USD", lines, payable_amount: usd(total) });
const hours = (small: number, named = true) => [
  { id: "one", date: "2026-02-10", hours: 5, billable: true, ...(named ? { customer: "test-big" } : {}) }, { id: "two", date: "2026-02-11", hours: 3, billable: false, ...(named ? { customer: "test-big" } : {}) },
  { id: "three", date: "2026-02-12", hours: small, billable: false, ...(named ? { customer: "test-small" } : {}) },
];
const business: readonly Rec[] = [
  rec(JournalEntry, { id: "test-february", status: "issued", entry_date: "2026-02-28", period: "2026-02", lines: february(850) }),
  bill("test-bill-big", "test-big", 7000, sold([6000, "test-chair"], [1000, "test-stool"])), bill("test-bill-small", "test-small", 1000, sold([1000, "test-stool"])),
  rec(LedgerAccount, { id: "test-sales", status: "active", code: "4000", name: "Test sales", account_type: "income" }), rec(LedgerAccount, { id: "test-bank", status: "active", code: "1000", name: "Test bank", account_type: "asset" }),
  rec(LedgerAccount, { id: "test-materials", status: "active", code: "5000", name: "Test materials", account_type: "expense", cost_behaviour: "variable" }),
  rec(LedgerAccount, { id: "test-rent", status: "active", code: "6000", name: "Test rent", account_type: "expense", cost_behaviour: "fixed", cost_driver: "sales" }),
  rec(Timesheet, { id: "test-hours", person: "test-worker", status: "approved", period_start: "2026-02-01", period_end: "2026-02-28", entries: hours(4) }),
];
const left = (big: number, small: number, chair: number, stool: number, not_named = 0) => ({ customers: { "test-big": big, "test-small": small }, products: { "test-chair": chair, "test-stool": stool }, not_named });
const c = (fixed: number, left: number, loss: "none" | "real" | "from the split" = "none") => ({ fixed, left, loss });
const sales = { "test-big": { "test-chair": 6000, "test-stool": 1000 }, "test-small": { "test-stool": 1000 } }, direct = left(3100, 150, 3000, 250), time = { "test-big": { billed: 5, not_billed: 3 }, "test-small": { billed: 0, not_billed: 4 } };
const big = c(1400, 1700), chair = c(1200, 1800), fixed = { customers: { "test-big": big, "test-small": c(200, -50, "from the split") }, products: { "test-chair": chair, "test-stool": c(400, -150, "from the split") } };
const says = (s: unknown, l: unknown, t: unknown, f: unknown) => ({ leaves: [], says: { [SALES]: s, [LEFT]: l, [TIME]: t, [FIXED]: f } });

export const example: Example = {
  business,
  then: says(sales, direct, time, fixed),
  missing: [{ input: JournalEntry, set: null }, { input: Invoice, set: null, then: says(null, direct, time, fixed) }, { input: LedgerAccount, set: null }, { input: Timesheet, set: null }],
  notGoodEnough: [
    { input: JournalEntry, set: { lines: february(850, false) }, when: "one cost names no customer and no product", then: says(sales, left(3100, 1000, 3000, 1100, 850), time, { customers: { "test-big": big, "test-small": c(200, 800) }, products: { "test-chair": chair, "test-stool": c(400, 700) } }) },
    { input: Invoice, set: { lines: sold([500]) }, when: "the bills name no product", then: says({ "test-big": { "other sales": 500 }, "test-small": { "other sales": 500 } }, direct, time, fixed) },
    { input: LedgerAccount, set: { cost_behaviour: undefined }, when: "nothing says which costs move with sales", then: says(sales, direct, time, fixed) },
    { input: Timesheet, set: { entries: hours(4, false) }, when: "the hours name no customer", then: says(sales, direct, { "shared time": { billed: 5, not_billed: 7 } }, fixed) },
  ],
  changed: [
    { input: JournalEntry, set: { lines: february(1200) }, then: says(sales, left(3100, -200, 3000, -100), time, { customers: { "test-big": big, "test-small": c(200, -400, "real") }, products: { "test-chair": chair, "test-stool": c(400, -500, "real") } }) },
    { input: Invoice, set: { lines: sold([1500, "test-stool"]) }, then: says({ "test-big": { "test-stool": 1500 }, "test-small": { "test-stool": 1500 } }, direct, time, fixed) },
    // The rent now moves with sales, so it is no fixed cost and stands on its own line.
    { input: LedgerAccount, set: { cost_behaviour: "variable" }, then: says(sales, left(3100, 150, 3000, 250, 1600), time, { customers: { "test-big": c(0, 3100), "test-small": c(0, 150) }, products: { "test-chair": c(0, 3000), "test-stool": c(0, 250) } }) },
    { input: Timesheet, set: { entries: hours(6) }, then: says(sales, direct, { ...time, "test-small": { billed: 0, not_billed: 6 } }, fixed) },
  ],
  takenBack: [
    { input: JournalEntry, set: { status: "void" }, then: says(sales, { customers: {}, products: {}, not_named: 0 }, time, { customers: {}, products: {} }) },
    { input: Invoice, set: { status: "void" }, then: says({}, direct, time, fixed) },
    { input: LedgerAccount, set: { status: "retired" }, then: says(sales, direct, time, fixed) },
    { input: Timesheet, set: { status: "rejected" }, then: says(sales, direct, {}, fixed) },
  ],
};
