// 9.1.2.5: January is over, one line sold less than planned and one cost more, and April is still only a plan.
// Good means more money than planned, so a cost above plan is bad. A month that is over with nothing posted counts as zero.
import { Budget } from "../../../../records/types/budget.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const DIFFERENCE = "The difference on each line of a month that is over, in money and as a share of plan, marked good or bad", OVER = "Which differences are over the limit";
const YEAR = "Where the year is expected to end on each account, from what is posted and what is forecast for the months still to come";
const usd = (value: number) => ({ value, currency: "USD" });
const plan = (sales: number, software: number) => [
  { category: "sales", period: "2026-01", kind: "revenue" as const, amount: sales, account: "test-sales", source: "test plan" },
  { category: "software", period: "2026-01", kind: "spend" as const, amount: software, account: "test-software", source: "test plan" },
  { category: "sales", period: "2026-04", kind: "revenue" as const, amount: 5000, account: "test-sales", source: "test plan" },
];
const posted = (sales: number, software: number, blank = 0) => [
  { account: "test-bank", debit: usd(sales) }, { account: "test-sales", credit: usd(sales) },
  { account: "test-software", debit: usd(software) }, { account: "test-bank", credit: usd(software + blank) }, ...(blank ? [{ account: "", debit: usd(blank) }] : []),
];
const april = (sales: number, software: number) => [
  { period: "2026-04", measure: "revenue", account: "test-sales", amount: usd(sales) }, { period: "2026-04", measure: "cost", account: "test-software", amount: usd(software) },
];
const limit = (value: number) => [{ id: "budget-difference", name: "Largest difference that needs no reason", amount: usd(value) }];
const business: readonly Rec[] = [
  rec(Budget, { id: "test-budget", title: "Test budget", currency: "USD", scenario: "base", start: "2026-01", end: "2026-12", opening_cash: { amount: 9000, as_of: "2026-01-01", source: "test bank" }, lines: plan(4000, 1000) }),
  rec(JournalEntry, { id: "test-january", status: "issued", entry_date: "2026-01-31", period: "2026-01", lines: posted(3000, 1250) }),
  rec(Policy, {
    id: "test-budget-policy", status: "approved", title: "Test budget policy", topic: "budget", purpose: "Say which differences matter", scope: "Every budget line", owner: "test-founder",
    rules: [{ id: "explain", text: "Explain a large difference" }], limits: limit(500), effective_from: "2026-01-01", review_date: "2027-01-01",
  }),
  rec(Forecast, { id: "test-forecast", status: "approved", kind: "cash", scenario: "base", budget: "test-budget", period_start: "2026-03-01", period_end: "2026-12-31", lines: april(4500, 1100) }),
];
const JANUARY_SALES = "2026-01 test-sales", JANUARY_SOFTWARE = "2026-01 test-software";
const sales = { difference: -1000, share: -0.25, good: false }, software = { difference: 250, share: 0.25, good: false };
const difference = { [JANUARY_SALES]: sales, [JANUARY_SOFTWARE]: software }, over = [JANUARY_SALES], year = { "test-sales": 7500, "test-software": 2350 };
const says = (d: unknown, o: unknown, y: unknown) => ({ leaves: [], says: { [DIFFERENCE]: d, [OVER]: o, [YEAR]: y } });

export const example: Example = {
  business,
  then: says(difference, over, year),
  missing: [{ input: Budget, set: null }, { input: JournalEntry, set: null }, { input: Policy, set: null, then: says(difference, null, year) }, { input: Forecast, set: null, then: says(difference, over, null) }],
  notGoodEnough: [
    { input: Budget, set: { lines: plan(4000, 1000).map(({ account: _none, ...line }) => line) }, when: "no line names an account" },
    { input: JournalEntry, set: { lines: posted(3000, 1000, 250) }, when: "one amount is posted to a blank account", then: says({ [JANUARY_SALES]: sales, [JANUARY_SOFTWARE]: { difference: 0, share: 0, good: true }, "not coded": 250 }, over, { "test-sales": 7500, "test-software": 2100 }) },
    { input: Policy, set: { limits: [{ id: "budget-difference", name: "Largest difference that needs no reason", text: "Anything large" }] }, when: "the limit gives no amount" },
    { input: Forecast, set: { lines: [{ period: "2026-04", measure: "revenue", account: "test-sales", amount: usd(4500) }, { period: "2026-04", measure: "cost", amount: usd(1100) }] }, when: "one line names no account", then: says(difference, over, { "test-sales": 7500, "test-software": 1250 }) },
  ],
  changed: [
    { input: Budget, set: { lines: plan(3000, 500) }, then: says({ [JANUARY_SALES]: { difference: 0, share: 0, good: true }, [JANUARY_SOFTWARE]: { difference: 750, share: 1.5, good: false } }, [JANUARY_SOFTWARE], year) },
    { input: JournalEntry, set: { lines: posted(5000, 1250) }, then: says({ [JANUARY_SALES]: { difference: 1000, share: 0.25, good: true }, [JANUARY_SOFTWARE]: software }, over, { "test-sales": 9500, "test-software": 2350 }) },
    { input: Policy, set: { limits: limit(200) }, then: says(difference, [JANUARY_SALES, JANUARY_SOFTWARE], year) },
    { input: Forecast, set: { lines: april(6000, 1000) }, then: says(difference, over, { "test-sales": 9000, "test-software": 2250 }) },
  ],
  takenBack: [
    { input: Budget, set: null },
    { input: JournalEntry, set: { status: "void" }, then: says({ [JANUARY_SALES]: { difference: -4000, share: -1, good: false }, [JANUARY_SOFTWARE]: { difference: -1000, share: -1, good: true } }, [JANUARY_SALES, JANUARY_SOFTWARE], { "test-sales": 4500, "test-software": 1100 }) },
    { input: Policy, set: { status: "retired" }, then: says(difference, null, year) },
    { input: Forecast, set: { status: "retired" }, then: says(difference, over, null) },
  ],
};
