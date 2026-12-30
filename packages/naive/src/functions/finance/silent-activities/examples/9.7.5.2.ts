// 9.7.5.2: a loan of 100000 at a moving rate with 15000 of it covered, a loan of 50000 at a fixed rate, and 40000 more to
// borrow in June. Nothing is stored.
import { FinancialInstrument } from "../../../../records/types/financial-instrument.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { type Example, type Result, rec } from "../what-an-activity-writes.ts";

const COST = "What a one point rise in rates would cost in a year after cover, today and once the borrowing expected is added";
const DUE = "What falls due each year", LEFT = "How much of what is owed today is left to cover under the policy";
const usd = (value: number) => ({ value, currency: "USD" });
const due = (date: string, amount: number) => ({ due: date, principal: usd(amount) });
const borrow = (amount?: number) => [{ period: "2026-06", measure: "new borrowing", ...(amount === undefined ? {} : { amount: usd(amount) }) }];
const uncovered = (amount: number) => [{ id: "uncovered", name: "Most owed at a moving rate and not covered", amount: usd(amount) }];
const business = [
  rec(FinancialInstrument, { id: "test-moving-loan", status: "active", kind: "loan", counterparty: "test-bank", principal: usd(100000), rate_percent: 7, rate_basis: "floating", rate_index: { name: "Test base rate", next_reset: "2026-04-01" }, payment_schedule: [due("2026-12-01", 10000), due("2027-12-01", 90000)] }),
  rec(FinancialInstrument, { id: "test-fixed-loan", status: "active", kind: "loan", counterparty: "test-bank", principal: usd(50000), rate_percent: 6, rate_basis: "fixed", payment_schedule: [due("2027-06-01", 50000)] }),
  rec(FinancialInstrument, { id: "test-rate-swap", status: "active", kind: "hedge", counterparty: "test-bank", derivative_type: "swap", principal: usd(15000), rate_basis: "floating", maturity_date: "2027-12-01" }),
  rec(Forecast, { id: "test-borrowing-forecast", status: "approved", kind: "cash", scenario: "expected", period_start: "2026-03-01", period_end: "2026-12-31", assumptions: ["New borrowing is at a moving rate"], lines: borrow(40000) }),
  rec(Policy, { id: "test-hedging-policy", status: "approved", title: "Test hedging policy", topic: "treasury", purpose: "Bear only the interest risk we can afford", scope: "All loans", owner: "test-founder", rules: [{ id: "cover", text: "Cover what is owed at a moving rate above the limit" }], limits: uncovered(60000), effective_from: "2026-01-01", review_date: "2027-01-01" }),
];
const first: Result = { leaves: [], says: { [COST]: { today: 850, expected: 1250 }, [DUE]: { "2026": 10000, "2027": 140000 }, [LEFT]: 25000 } };
const but = (says: Result["says"]): Result => ({ leaves: [], says: { ...first.says, ...says } });
const todayOnly = but({ [COST]: { today: 850 } }), noLimit = but({ [LEFT]: null });

export const example: Example = {
  business,
  then: first,
  missing: [{ input: FinancialInstrument, set: null }, { input: Forecast, set: null, then: todayOnly }, { input: Policy, set: null, then: noLimit }],
  notGoodEnough: [
    { input: FinancialInstrument, set: { rate_basis: undefined }, when: "nothing says whether the rate moves" },
    { input: Forecast, set: { lines: borrow() }, when: "the new borrowing has no amount", then: todayOnly },
    { input: Policy, set: { limits: [{ id: "uncovered", name: "Most owed at a moving rate and not covered", text: "A prudent part" }] }, when: "the policy gives no figure", then: noLimit },
  ],
  changed: [
    // The bank moved the loan to a fixed rate, so today's risk is gone.
    { input: FinancialInstrument, set: { rate_basis: "fixed" }, then: but({ [COST]: { today: 0, expected: 400 }, [LEFT]: 0 }) },
    { input: Forecast, set: { lines: borrow(20000) }, then: but({ [COST]: { today: 850, expected: 1050 } }) },
    { input: Policy, set: { limits: uncovered(80000) }, then: but({ [LEFT]: 5000 }) },
  ],
  takenBack: [
    { input: FinancialInstrument, set: { status: "retired" }, then: { leaves: [], says: { [COST]: { today: 0, expected: 400 }, [DUE]: {}, [LEFT]: 0 } } },
    { input: Forecast, set: { status: "retired" }, then: todayOnly },
    { input: Policy, set: { status: "retired" }, then: noLimit },
  ],
};
