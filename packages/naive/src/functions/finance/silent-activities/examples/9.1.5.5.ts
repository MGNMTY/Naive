// 9.1.5.5: two buyers joined in January and one in February. One grew, one left, and sales are 1000 short of the goal.
// A buyer joins in the month of their first bill. Stayed means they bought as much as the month before or less, and grew means more.
import { Goal } from "../../../../records/types/goal.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { Opportunity } from "../../../../records/types/opportunity.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const GROUPS = "Sales from each group of customers who joined together, period by period, and how many stayed, grew or left", PROFIT = "What it cost to win and to serve them, and the profit left";
const TARGET = "How far each plan is from its target", REASONS = "How often each reason for winning or losing came up";
const usd = (value: number) => ({ value, currency: "USD" });
const sold = (amount: number) => [{ description: "Test furniture", product: "test-chair", line_amount: usd(amount) }];
const bill = (id: string, customer: string, issue_date: string, amount: number): Rec => rec(Invoice, { id, direction: "issued", status: "issued", customer, issue_date, currency: "USD", lines: sold(amount), payable_amount: usd(amount) });
const deal = (id: string, account: string, pipeline_stage: "won" | "lost" | "negotiation", outcome?: { reason: string; category: "product" | "price"; from: "buyer" }): Rec => rec(Opportunity, { id, title: `Test deal with ${account}`, account, pipeline_stage, source: "inbound", created: "2026-01-10T10:00:00Z", ...(outcome ? { outcome } : {}) });
const served = (amount: number, named = true) => [{ account: "test-delivery", debit: usd(amount), ...(named ? { customer: "test-first" } : {}) }, { account: "test-delivery", debit: usd(500), ...(named ? { customer: "test-third" } : {}) }, { account: "test-bank", credit: usd(amount + 500) }];
const measure = (target?: number) => [{ id: "sales", statement: "Sales to new customers", unit: "USD", ...(target ? { target } : {}) }];
const business: readonly Rec[] = [
  rec(Goal, { id: "test-new-customers", kind: "function", statement: "New customers buy from the business", status: "active", due: "2026-03-31", owner: "test-founder", measures: measure(6000) }),
  bill("test-bill-1", "test-first", "2026-01-15", 1000), bill("test-bill-2", "test-second", "2026-01-20", 500), bill("test-bill-3", "test-first", "2026-02-15", 1500), bill("test-bill-4", "test-third", "2026-02-20", 2000),
  deal("test-deal-1", "test-first", "won", { reason: "The chair fits", category: "product", from: "buyer" }), deal("test-deal-2", "test-fourth", "lost", { reason: "Too dear", category: "price", from: "buyer" }), deal("test-deal-3", "test-fifth", "negotiation"),
  rec(JournalEntry, { id: "test-february", status: "issued", entry_date: "2026-02-28", period: "2026-02", lines: served(1500) }),
  rec(SpendRegister, { id: "test-advert", vendor: "Test paper", purpose: "Test advert for new buyers", amount: 500, currency: "USD", cadence: "one-time", account: "test-card", function: "marketing-and-sales", status: "active", campaign: "test-spring", last_charged: "2026-02-03" }),
];
const group = (sales: Readonly<Record<string, number>>, stayed: number, grew: number, left: number) => ({ sales, stayed, grew, left });
const groups = { "2026-01": group({ "2026-01": 1500, "2026-02": 1500 }, 0, 1, 1), "2026-02": group({ "2026-02": 2000 }, 0, 0, 0) }, reasons = { product: 1, price: 1 };
const profit = (win: number, serve: number | null, left: number | null) => ({ win, serve, left }), short = { "test-new-customers": -1000 };
const says = (g: unknown, p: unknown, t: unknown, r: unknown) => ({ leaves: [], says: { [GROUPS]: g, [PROFIT]: p, [TARGET]: t, [REASONS]: r } });
const all = says(groups, profit(500, 2000, 2500), short, reasons), costNotKnown = says(groups, profit(500, null, null), short, reasons), nothingToWinThem = says(groups, profit(0, 2000, 3000), short, reasons);

export const example: Example = {
  business,
  then: all,
  missing: [{ input: Goal, set: null }, { input: Invoice, set: null }, { input: Opportunity, set: null }, { input: JournalEntry, set: null, then: costNotKnown }, { input: SpendRegister, set: null }],
  notGoodEnough: [
    { input: Goal, set: { measures: measure() }, when: "the goal gives no figure" },
    { input: Invoice, set: { customer: undefined }, when: "the bills name no customer" },
    { input: Opportunity, set: { outcome: undefined }, when: "nobody wrote down why the deals closed", then: says(groups, profit(500, 2000, 2500), short, { unknown: 2 }) },
    { input: JournalEntry, set: { lines: served(1500, false) }, when: "the costs name no customer", then: costNotKnown },
    { input: SpendRegister, set: { campaign: undefined }, when: "the charge names no campaign", then: nothingToWinThem },
  ],
  changed: [
    { input: Goal, set: { measures: measure(4500) }, then: says(groups, profit(500, 2000, 2500), { "test-new-customers": 500 }, reasons) },
    { input: Invoice, set: { lines: sold(1000) }, then: says({ "2026-01": group({ "2026-01": 2000, "2026-02": 1000 }, 1, 0, 1), "2026-02": group({ "2026-02": 1000 }, 0, 0, 0) }, profit(500, 2000, 1500), { "test-new-customers": -2000 }, reasons) },
    { input: Opportunity, set: { outcome: { reason: "It came in time for the opening", category: "timing", from: "buyer" } }, then: says(groups, profit(500, 2000, 2500), short, { timing: 2 }) },
    { input: JournalEntry, set: { lines: served(2500) }, then: says(groups, profit(500, 3000, 1500), short, reasons) },
    { input: SpendRegister, set: { amount: 800 }, then: says(groups, profit(800, 2000, 2200), short, reasons) },
  ],
  takenBack: [
    { input: Goal, set: { status: "dropped" }, then: all },
    { input: Invoice, set: { status: "void" }, then: says({}, profit(500, 2000, -2500), { "test-new-customers": -6000 }, reasons) },
    { input: Opportunity, set: { pipeline_stage: "negotiation" }, then: says(groups, profit(500, 2000, 2500), short, {}) },
    { input: JournalEntry, set: { status: "void" }, then: says(groups, profit(500, 0, 4500), short, reasons) },
    { input: SpendRegister, set: { last_charged: null }, then: nothingToWinThem },
  ],
};
