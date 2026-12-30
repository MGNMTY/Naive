// 9.7.4.3: 50000 USD in the bank, two investments, a credit line with 8000 drawn, and 20000 agreed as the least to keep.
// The money summary holds cash in cents, and every other record in whole money.
import { FinancialInstrument } from "../../../../records/types/financial-instrument.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { type Example, type Result, rec } from "../what-an-activity-writes.ts";

const REACH = "Cash that could be reached today, within a week and within a month", FREE = "Credit still free to draw";
const LEAST = "How far cash is above or below the least to keep, today and at the end of each week forecast";
const usd = (value: number) => ({ value, currency: "USD" });
const line = (period: string, measure: "cash in" | "cash out", amount?: number) => ({ period, measure, ...(amount === undefined ? {} : { amount: usd(amount) }) });
const drawing = (financial_instrument?: string) => [{ account: "test-ledger-bank", debit: usd(8000) }, { account: "test-ledger-loans", credit: usd(8000), ...(financial_instrument ? { financial_instrument } : {}) }];
const atLeast = (amount?: number) => [{ id: "least-cash", name: "Least cash to keep", ...(amount === undefined ? {} : { amount: usd(amount) }) }];
const business = [
  rec(MoneySummary, { source: "records", as_of: "2026-03-02T08:00:00Z", cash: { amount: 5000000, currency: "USD" }, note: "Test balance" }),
  rec(FinancialInstrument, { id: "test-fund", status: "active", kind: "investment", counterparty: "test-fund-house", principal: usd(20000), days_to_cash: 3, valuations: [{ as_of: "2026-02-27", amount: usd(20400), source: "Test statement" }] }),
  rec(FinancialInstrument, { id: "test-deposit", status: "active", kind: "investment", counterparty: "test-bank", principal: usd(10000), days_to_cash: 20 }),
  rec(FinancialInstrument, { id: "test-credit-line", status: "active", kind: "loan", counterparty: "test-bank", limit: usd(30000) }),
  rec(JournalEntry, { id: "test-drawing", status: "settled", entry_date: "2026-02-16", lines: drawing("test-credit-line") }),
  rec(Forecast, { id: "test-cash-forecast", status: "approved", kind: "cash", scenario: "expected", period_start: "2026-03-02", period_end: "2026-03-15", granularity: "week", lines: [line("2026-W10", "cash in", 3000), line("2026-W10", "cash out", 8000), line("2026-W11", "cash out", 15000)] }),
  rec(Policy, { id: "test-treasury-policy", status: "approved", title: "Test treasury policy", topic: "treasury", purpose: "Keep enough cash", scope: "All cash", owner: "test-founder", rules: [{ id: "keep", text: "Never plan to fall below the least cash" }], limits: atLeast(20000), effective_from: "2026-01-01", review_date: "2027-01-01" }),
];
const first: Result = { leaves: [], says: { [REACH]: { today: 50000, week: 70400, month: 80400 }, [FREE]: { "test-credit-line": 22000 }, [LEAST]: { today: 30000, "2026-W10": 25000, "2026-W11": 10000 } } };
const but = (says: Result["says"]): Result => ({ leaves: [], says: { ...first.says, ...says } });
const bankOnly = { today: 50000, week: 50000, month: 50000 };

export const example: Example = {
  business,
  then: first,
  // A week on, the first week is over, so only the second is still to come.
  anotherDay: { now: "2026-03-09T09:00:00Z", then: but({ [LEAST]: { today: 30000, "2026-W11": 15000 } }) },
  missing: [
    { input: MoneySummary, set: null },
    { input: FinancialInstrument, set: null, then: but({ [REACH]: bankOnly, [FREE]: null }) },
    { input: JournalEntry, set: null, then: but({ [FREE]: null }) },
    { input: Forecast, set: null, then: but({ [LEAST]: { today: 30000 } }) },
    { input: Policy, set: null, then: but({ [LEAST]: null }) },
  ],
  notGoodEnough: [
    { input: MoneySummary, set: { as_of: "2026-01-15T08:00:00Z" }, when: "the balance is more than six weeks old" },
    { input: FinancialInstrument, set: { days_to_cash: undefined }, when: "nothing says how long a sale takes", then: but({ [REACH]: bankOnly }) },
    { input: JournalEntry, set: { lines: drawing() }, when: "the entry does not say which credit line was drawn", then: but({ [FREE]: null }) },
    { input: Forecast, set: { lines: [line("2026-W10", "cash in", 3000), line("2026-W10", "cash out", 8000), line("2026-W11", "cash out")] }, when: "the second week has no figure", then: but({ [LEAST]: { today: 30000, "2026-W10": 25000 } }) },
    { input: Policy, set: { limits: atLeast() }, when: "the policy gives no figure", then: but({ [LEAST]: null }) },
  ],
  changed: [
    { input: MoneySummary, set: { cash: { amount: 4000000, currency: "USD" } }, then: but({ [REACH]: { today: 40000, week: 60400, month: 70400 }, [LEAST]: { today: 20000, "2026-W10": 15000, "2026-W11": 0 } }) },
    { input: FinancialInstrument, set: { days_to_cash: 20 }, then: but({ [REACH]: { today: 50000, week: 50000, month: 80400 } }) },
    { input: JournalEntry, set: { lines: [{ account: "test-ledger-bank", debit: usd(12000) }, { account: "test-ledger-loans", credit: usd(12000), financial_instrument: "test-credit-line" }] }, then: but({ [FREE]: { "test-credit-line": 18000 } }) },
    { input: Forecast, set: { lines: [line("2026-W10", "cash out", 5000), line("2026-W11", "cash out", 35000)] }, then: but({ [LEAST]: { today: 30000, "2026-W10": 25000, "2026-W11": -10000 } }) },
    { input: Policy, set: { limits: atLeast(25000) }, then: but({ [LEAST]: { today: 25000, "2026-W10": 20000, "2026-W11": 5000 } }) },
  ],
  takenBack: [
    { input: MoneySummary, set: null },
    { input: FinancialInstrument, set: { status: "retired" }, then: but({ [REACH]: bankOnly, [FREE]: null }) },
    { input: JournalEntry, set: { status: "void" }, then: but({ [FREE]: { "test-credit-line": 30000 } }) },
    { input: Forecast, set: { status: "retired" }, then: but({ [LEAST]: { today: 30000 } }) },
    { input: Policy, set: { status: "retired" }, then: but({ [LEAST]: null }) },
  ],
};
