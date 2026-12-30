// 9.3.4.3: February's report on the test shop, which is ahead of its sales budget and has spent less than planned.
// Income and spending are both above zero, and a gap is what happened less what was planned.
import { Budget } from "../../../../records/types/budget.record.ts";
import { FinancialStatement } from "../../../../records/types/financial-statement.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../records/types/ledger-account.record.ts";
import { type Example, type Figures, type Rec, rec } from "../what-an-activity-writes.ts";

const MOVED = "The unit's income and spending, for the month and the year so far", GAP = "The gap to the budget, in money and percent", PROFIT = "Profit by product and by customer";
const YEAR = "What the full year is now expected to come to", OWNS = "What the unit owns and owes at the month end";
const usd = (value: number) => ({ value, currency: "USD" });
const account = (id: string, code: string, account_type: "asset" | "income" | "expense"): Rec => rec(LedgerAccount, { id, status: "active", code, name: `Account ${id}`, account_type });
const at = (customer: string) => ({ org_unit: "test-shop", product: "test-mug", customer });
const lines = (sold: number, spent: number, customer: string) => [{ account: "test-cash", debit: usd(sold - spent) }, { account: "test-clay", debit: usd(spent), ...at(customer) }, { account: "test-sales", credit: usd(sold), ...at(customer) }];
const month = (id: string, period: string, sold: number, spent: number, customer: string): Rec => rec(JournalEntry, { id, status: "issued", entry_date: `${period}-20`, period, lines: lines(sold, spent, customer) });
const plan = (sales: number, clay: number, named = true) => ({ lines: [
  { category: "sales", period: "2026-02", kind: "revenue" as const, amount: sales, source: "test assumption", ...(named ? { account: "test-sales" } : {}) },
  { category: "clay", period: "2026-02", kind: "spend" as const, amount: clay, source: "test assumption", account: "test-clay" },
] });
const budget = rec(Budget, { id: "test-budget", title: "Test budget", currency: "USD", scenario: "base", start: "2026-01", end: "2026-12", opening_cash: { amount: 2000, as_of: "2026-01-01", source: "test bank" }, ...plan(800, 500) });
const figures = (stock: number, explanation?: string) => ({ figures: [{ line: "Stock", amount: usd(stock), prior_amount: usd(200), ...(explanation ? { explanation } : {}) }, { line: "Unpaid bills", amount: usd(150), prior_amount: usd(150) }] });
const statement = rec(FinancialStatement, { id: "test-shop-balance", kind: "balance-sheet", status: "approved", period_start: "2026-02-01", period_end: "2026-02-28", currency: "USD", entity: "test-shop", view: "management", ...figures(700, "Clay was bought early for the spring") });
const quarters = (each: number) => ({ lines: ["2026-Q1", "2026-Q2", "2026-Q3", "2026-Q4"].map((period) => ({ period, measure: "revenue", amount: usd(each), account: "test-sales" })) });
const forecast = rec(Forecast, { id: "test-forecast", status: "approved", kind: "sales", scenario: "base", period_start: "2026-01-01", period_end: "2026-12-31", currency: "USD", updated: "2026-02-10", ...quarters(3000) });

const right: Figures = {
  [MOVED]: { "test-shop": { month: { income: 1000, spending: 400 }, year: { income: 1800, spending: 700 } } },
  [GAP]: { "test-sales": { money: 200, percent: 25 }, "test-clay": { money: -100, percent: -20 } },
  [PROFIT]: { products: { "test-mug": 1100 }, customers: { "test-cafe": 500, "test-hotel": 600 } },
  [YEAR]: { madeOn: "2026-02-10", amounts: { "test-sales": 12000 } }, [OWNS]: { Stock: 700, "Unpaid bills": 150 },
};
const but = (says: Figures) => ({ leaves: [], says: { ...right, ...says } });

export const example: Example = {
  business: [account("test-cash", "1000", "asset"), account("test-sales", "4000", "income"), account("test-clay", "5000", "expense"), month("test-january", "2026-01", 800, 300, "test-cafe"), month("test-february", "2026-02", 1000, 400, "test-hotel"), budget, statement, forecast],
  then: but({}),
  missing: [
    { input: JournalEntry, set: null }, { input: LedgerAccount, set: null },
    { input: Budget, set: null, then: but({ [GAP]: null }) }, { input: FinancialStatement, set: null, then: but({ [OWNS]: null }) }, { input: Forecast, set: null, then: but({ [YEAR]: null }) },
  ],
  notGoodEnough: [
    { input: JournalEntry, set: { lines: [{ account: "test-clay", debit: usd(400) }, { account: "test-sales", credit: usd(400) }] }, when: "an entry for income and spending names no unit" },
    { input: LedgerAccount, set: { status: "proposed" }, when: "the accounts are not agreed yet" },
    { input: Budget, set: plan(800, 500, false), when: "a budget line names no account" },
    { input: FinancialStatement, set: figures(700), when: "a figure moved and has no reason" },
    { input: Forecast, set: { updated: "2025-09-30" }, when: "the forecast was made last year", then: but({ [YEAR]: { madeOn: "2025-09-30", amounts: { "test-sales": 12000 } } }) },
  ],
  changed: [
    { input: JournalEntry, set: { lines: lines(900, 500, "test-cafe") }, then: but({
      [MOVED]: { "test-shop": { month: { income: 900, spending: 500 }, year: { income: 1800, spending: 1000 } } }, [GAP]: { "test-sales": { money: 100, percent: 12.5 }, "test-clay": { money: 0, percent: 0 } },
      [PROFIT]: { products: { "test-mug": 800 }, customers: { "test-cafe": 800 } },
    }) },
    { input: LedgerAccount, set: { name: "Test account with a new name" }, then: but({}) },
    { input: Budget, set: plan(1000, 400), then: but({ [GAP]: { "test-sales": { money: 0, percent: 0 }, "test-clay": { money: 0, percent: 0 } } }) },
    { input: FinancialStatement, set: figures(900, "More clay was bought"), then: but({ [OWNS]: { Stock: 900, "Unpaid bills": 150 } }) },
    { input: Forecast, set: quarters(2500), then: but({ [YEAR]: { madeOn: "2026-02-10", amounts: { "test-sales": 10000 } } }) },
  ],
  takenBack: [
    { input: JournalEntry, set: { status: "void" }, then: but({
      [MOVED]: { "test-shop": { month: { income: 0, spending: 0 }, year: { income: 0, spending: 0 } } }, [GAP]: { "test-sales": { money: -800, percent: -100 }, "test-clay": { money: -500, percent: -100 } }, [PROFIT]: { products: {}, customers: {} },
    }) },
    { input: LedgerAccount, set: { status: "retired" }, then: but({}) },
    { input: Budget, set: null, then: but({ [GAP]: null }) },
    { input: FinancialStatement, set: { status: "retired" }, then: but({ [OWNS]: null }) },
    { input: Forecast, set: { status: "retired" }, then: but({ [YEAR]: null }) },
  ],
};
