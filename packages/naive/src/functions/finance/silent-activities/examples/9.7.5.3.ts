// 9.7.5.3: 30000 EUR owed to the business and 10000 EUR that it owes, a deal that sells 5000 EUR, and 3000 EUR net expected
// in April, at 1.25 USD to the euro. Nothing is stored.
import { ExchangeRate } from "../../../../records/types/exchange-rate.record.ts";
import { FinancialInstrument } from "../../../../records/types/financial-instrument.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../records/types/ledger-account.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { type Example, type Rec, type Result, rec } from "../what-an-activity-writes.ts";

const NET = "What is held less what is owed in each foreign currency after cover", MOVE = "What a ten percent move in each rate would cost, with the sales and costs expected";
const LEFT = "How much of each foreign currency is left to cover under the policy";
const eur = (value: number) => ({ value, currency: "EUR" });
const both = (debit: string, credit: string, amount: number) => [{ account: debit, debit: eur(amount) }, { account: credit, credit: eur(amount) }];
const entry = (id: string, lines: ReturnType<typeof both>): Rec => rec(JournalEntry, { id, status: "settled", entry_date: "2026-02-20", lines });
const account = (id: string, code: string, account_type: "asset" | "liability" | "income" | "expense"): Rec => rec(LedgerAccount, { id, status: "active", code, name: `Test ${account_type} account`, account_type });
const sells = (amount: number) => [{ direction: "pay" as const, amount: eur(amount) }, { direction: "receive" as const, amount: { value: amount * 1.25, currency: "USD" } }];
const expected = (sales?: number, costs = 1000) => [{ period: "2026-04", measure: "cash in", ...(sales === undefined ? {} : { amount: eur(sales) }) }, { period: "2026-04", measure: "cash out", ...(sales === undefined ? {} : { amount: eur(costs) }) }];
const uncovered = (amount: number) => [{ id: "euro", name: "Most euros left uncovered", amount: eur(amount) }];
const business = [
  entry("test-sale", both("test-ledger-owed-to-us", "test-ledger-sales", 30000)), entry("test-purchase", both("test-ledger-costs", "test-ledger-we-owe", 10000)),
  account("test-ledger-owed-to-us", "1200", "asset"), account("test-ledger-we-owe", "2000", "liability"), account("test-ledger-sales", "4000", "income"), account("test-ledger-costs", "5000", "expense"),
  rec(ExchangeRate, { id: "test-euro-rate", base_currency: "EUR", quote_currency: "USD", rate: 1.25, rate_date: "2026-03-02", kind: "closing", source: "Test rate sheet" }),
  rec(FinancialInstrument, { id: "test-euro-forward", status: "active", kind: "hedge", counterparty: "test-bank", derivative_type: "forward", maturity_date: "2026-04-30", legs: sells(5000) }),
  rec(Forecast, { id: "test-euro-forecast", status: "approved", kind: "cash", scenario: "expected", period_start: "2026-04-01", period_end: "2026-04-30", lines: expected(4000) }),
  rec(Policy, { id: "test-currency-policy", status: "approved", title: "Test currency policy", topic: "treasury", purpose: "Bear only the currency risk we can afford", scope: "All currencies", owner: "test-founder", rules: [{ id: "cover", text: "Cover euros above the limit" }], limits: uncovered(10000), effective_from: "2026-01-01", review_date: "2027-01-01" }),
];
const says = (net: number, move: number, left: number | null): Result => ({ leaves: [], says: { [NET]: { EUR: net }, [MOVE]: { EUR: move }, [LEFT]: left === null ? null : { EUR: left } } });
const first = says(15000, 2250, 5000), notInBooks = says(-5000, 250, 0), uncoveredAll = says(20000, 2875, 10000), todayOnly = says(15000, 1875, 5000), noLimit = says(15000, 2250, null);

export const example: Example = {
  business,
  then: first,
  missing: [
    { input: JournalEntry, set: null }, { input: LedgerAccount, set: null }, { input: ExchangeRate, set: null }, { input: FinancialInstrument, set: null },
    { input: Forecast, set: null, then: todayOnly }, { input: Policy, set: null, then: noLimit },
  ],
  notGoodEnough: [
    { input: JournalEntry, set: { status: "draft" }, when: "the entries are still drafts", then: notInBooks },
    { input: LedgerAccount, set: { status: "proposed" }, when: "the account is only proposed, so its type is not settled" },
    { input: ExchangeRate, set: { source: undefined }, when: "the rate has no source" },
    { input: FinancialInstrument, set: { legs: undefined }, when: "the deal does not say how much of which currency", then: uncoveredAll },
    { input: Forecast, set: { lines: expected() }, when: "the lines have no amount and so no currency", then: todayOnly },
    { input: Policy, set: { limits: [{ id: "euro", name: "Most euros left uncovered", text: "A prudent part" }] }, when: "the policy gives no figure", then: noLimit },
  ],
  changed: [
    { input: JournalEntry, set: { lines: both("test-ledger-owed-to-us", "test-ledger-sales", 12000) }, then: says(19000, 2750, 9000) },
    // Every account turns out to be a cost, so nothing in the books is held or owed.
    { input: LedgerAccount, set: { account_type: "expense" }, then: notInBooks },
    { input: ExchangeRate, set: { rate: 1.2 }, then: says(15000, 2160, 5000) },
    { input: FinancialInstrument, set: { legs: sells(8000) }, then: says(12000, 1875, 2000) },
    { input: Forecast, set: { lines: expected(9000) }, then: says(15000, 2875, 5000) },
    { input: Policy, set: { limits: uncovered(12000) }, then: says(15000, 2250, 3000) },
  ],
  takenBack: [
    { input: JournalEntry, set: { status: "void" }, then: notInBooks },
    { input: LedgerAccount, set: { status: "retired" }, then: first },
    { input: ExchangeRate, set: null },
    { input: FinancialInstrument, set: { status: "retired" }, then: uncoveredAll },
    { input: Forecast, set: { status: "retired" }, then: todayOnly },
    { input: Policy, set: { status: "retired" }, then: noLimit },
  ],
};
