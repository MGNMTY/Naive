// 9.3.4.4: February's costs of a test group with two units. The rent is shared by both, one unit's bill to the other is
// left out, and a gap is what was spent less what was planned.
import { Budget } from "../../../../records/types/budget.record.ts";
import { FinancialStatement } from "../../../../records/types/financial-statement.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../records/types/ledger-account.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { type Example, type Figures, type Rec, rec } from "../what-an-activity-writes.ts";

const COSTS = "Each cost by unit and for the group, without dealings between its own companies", GAP = "The gap to the budget, and whether it is large enough to need an answer";
const SPREAD = "How each shared cost is spread over the units", END = "What each cost is now expected to come to by the end", OPEN = "The large gaps nobody has explained yet";
const usd = (value: number) => ({ value, currency: "USD" });
const account = (id: string, code: string, account_type: "asset" | "liability" | "expense", driver?: string): Rec => rec(LedgerAccount, { id, status: "active", code, name: `Account ${id}`, account_type, ...(driver ? { cost_driver: driver } : {}) });
const spent = (shop: number, studio: number) => ({ lines: [{ account: "test-clay", debit: usd(shop), org_unit: "test-shop" }, { account: "test-clay", debit: usd(studio), org_unit: "test-studio" }, { account: "test-rent", debit: usd(600) }, { account: "test-cash", credit: usd(shop + studio + 600) }] });
const costs = rec(JournalEntry, { id: "test-costs", status: "issued", entry_date: "2026-02-20", period: "2026-02", source: "invoice", ...spent(400, 200) });
const inside = rec(JournalEntry, { id: "test-inside-bill", status: "issued", entry_date: "2026-02-21", period: "2026-02", source: "invoice", adjustment_kind: "intercompany", counterparty_entity: "test-shop-company", lines: [{ account: "test-clay", debit: usd(250), org_unit: "test-studio" }, { account: "test-owed", credit: usd(250) }] });
const plan = (clay: number, named = true) => ({ lines: [
  { category: "clay", period: "2026-02", kind: "spend" as const, amount: clay, source: "test assumption", ...(named ? { account: "test-clay" } : {}) },
  { category: "rent", period: "2026-02", kind: "spend" as const, amount: 600, source: "test assumption", account: "test-rent" },
] });
const budget = rec(Budget, { id: "test-budget", title: "Test budget", currency: "USD", scenario: "base", start: "2026-01", end: "2026-12", opening_cash: { amount: 9000, as_of: "2026-01-01", source: "test bank" }, ...plan(500) });
const limits = (value: number) => ({ limits: [{ id: "large-gap", name: "The smallest gap that has to be explained", amount: usd(value) }] });
const policy = rec(Policy, { id: "test-budget-policy", status: "approved", title: "Test budget policy", topic: "budget", purpose: "Say when a gap is explained", scope: "Every budget", owner: "test-founder", rules: [{ id: "explain", text: "Explain a large gap" }], ...limits(50), effective_from: "2026-01-01", review_date: "2027-01-01" });
const year = (each: number) => ({ lines: ["2026-H1", "2026-H2"].map((period) => ({ period, measure: "cost", amount: usd(each), account: "test-clay" })) });
const forecast = rec(Forecast, { id: "test-cost-forecast", status: "approved", kind: "cost", scenario: "base", period_start: "2026-01-01", period_end: "2026-12-31", currency: "USD", updated: "2026-02-10", ...year(3300) });
const reason = (on: string, explanation?: string) => ({ figures: [{ line: "Costs", account: on, amount: usd(600), ...(explanation ? { explanation } : {}) }] });
const statement = rec(FinancialStatement, { id: "test-group-statement", kind: "profit-or-loss", status: "approved", period_start: "2026-02-01", period_end: "2026-02-28", currency: "USD", entity: "test-group", ...reason("test-clay", "Clay cost more for each bag") });

const gap = (money: number, percent: number, large?: boolean) => ({ money, percent, ...(large === undefined ? {} : { large }) });
const right: Figures = {
  [COSTS]: { "test-clay": { units: { "test-shop": 400, "test-studio": 200 }, group: 600 }, "test-rent": { units: {}, group: 600 } },
  [GAP]: { "test-clay": gap(100, 20, true), "test-rent": gap(0, 0, false) }, [SPREAD]: { "test-rent": { "test-shop": 400, "test-studio": 200 } },
  [END]: { madeOn: "2026-02-10", amounts: { "test-clay": 6600 } }, [OPEN]: [],
};
const but = (says: Figures) => ({ leaves: [], says: { ...right, ...says } });
const noSize = but({ [GAP]: { "test-clay": gap(100, 20), "test-rent": gap(0, 0) }, [OPEN]: null }), noBudget = but({ [GAP]: null, [OPEN]: null }), noReason = but({ [OPEN]: ["test-clay"] });

export const example: Example = {
  business: [account("test-cash", "1000", "asset"), account("test-owed", "2000", "liability"), account("test-clay", "5000", "expense"), account("test-rent", "6000", "expense", "Each unit's own costs"), costs, inside, budget, policy, forecast, statement],
  then: but({}),
  missing: [
    { input: JournalEntry, set: null }, { input: LedgerAccount, set: null }, { input: Budget, set: null, then: noBudget }, { input: Policy, set: null, then: noSize },
    { input: Forecast, set: null, then: but({ [END]: null }) }, { input: FinancialStatement, set: null, then: noReason },
  ],
  notGoodEnough: [
    { input: JournalEntry, set: { adjustment_kind: undefined }, when: "an entry with one of the group's own companies is not marked as one" },
    { input: LedgerAccount, set: { cost_driver: undefined }, when: "nobody has said what drives a shared cost", then: but({ [SPREAD]: {} }) },
    { input: Budget, set: plan(500, false), when: "a budget line names no account" },
    { input: Policy, set: { limits: undefined }, when: "the policy does not say how large a gap must be", then: noSize },
    { input: Forecast, set: { updated: "2025-09-30" }, when: "the forecast was made last year", then: but({ [END]: { madeOn: "2025-09-30", amounts: { "test-clay": 6600 } } }) },
    { input: FinancialStatement, set: reason("test-clay"), when: "a cost that is off its budget has no reason" },
  ],
  changed: [
    { input: JournalEntry, set: spent(500, 100), then: but({ [COSTS]: { "test-clay": { units: { "test-shop": 500, "test-studio": 100 }, group: 600 }, "test-rent": { units: {}, group: 600 } }, [SPREAD]: { "test-rent": { "test-shop": 500, "test-studio": 100 } } }) },
    { input: LedgerAccount, set: { cost_driver: "The same for every unit" }, then: but({ [SPREAD]: { "test-rent": { "test-shop": 300, "test-studio": 300 } } }) },
    { input: Budget, set: plan(600), then: but({ [GAP]: { "test-clay": gap(0, 0, false), "test-rent": gap(0, 0, false) } }) },
    { input: Policy, set: limits(150), then: but({ [GAP]: { "test-clay": gap(100, 20, false), "test-rent": gap(0, 0, false) } }) },
    { input: Forecast, set: year(3500), then: but({ [END]: { madeOn: "2026-02-10", amounts: { "test-clay": 7000 } } }) },
    { input: FinancialStatement, set: reason("test-rent", "The rent did not move"), then: noReason },
  ],
  takenBack: [
    { input: JournalEntry, set: { status: "void" }, then: but({ [COSTS]: {}, [GAP]: { "test-clay": gap(-500, -100, true), "test-rent": gap(-600, -100, true) }, [SPREAD]: {}, [OPEN]: ["test-rent"] }) },
    { input: LedgerAccount, set: { status: "retired" }, then: but({}) }, { input: Budget, set: null, then: noBudget }, { input: Policy, set: { status: "retired" }, then: noSize },
    { input: Forecast, set: { status: "retired" }, then: but({ [END]: null }) }, { input: FinancialStatement, set: { status: "retired" }, then: noReason },
  ],
};
