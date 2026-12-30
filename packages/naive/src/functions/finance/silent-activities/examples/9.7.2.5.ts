// 9.7.2.5: cash runs 3000 USD short in the second week of March. One bill can be chased, one payment can go later and one
// credit line can be drawn, so a question is opened. The money summary holds cash in cents.
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { FinancialInstrument } from "../../../../records/types/financial-instrument.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { type Example, type Rec, type Result, rec } from "../what-an-activity-writes.ts";

const SHORT = "The week cash runs short, and by how much", OWED = "What is still owed on each bill", DAYS = "How many days of cash each choice frees";
const usd = (value: number) => ({ value, currency: "USD" });
const weeks = (second?: number) => [{ period: "2026-W10", measure: "cash out", amount: usd(1000) }, { period: "2026-W11", measure: "cash out", ...(second === undefined ? {} : { amount: usd(second) }) }];
const least = (amount: number) => [{ id: "least-cash", name: "Least cash to keep", amount: usd(amount) }];
const business = [
  rec(MoneySummary, { source: "records", as_of: "2026-03-02T08:00:00Z", cash: { amount: 1000000, currency: "USD" }, note: "Test balance" }),
  rec(Forecast, { id: "test-cash-forecast", status: "approved", kind: "cash", scenario: "expected", period_start: "2026-03-02", period_end: "2026-03-15", granularity: "week", lines: weeks(12000) }),
  rec(Invoice, { id: "test-sale-bill", direction: "issued", status: "issued", customer: "test-buyer", issue_date: "2026-02-18", due_date: "2026-03-20", payment_terms: "30 days", currency: "USD", payable_amount: usd(6000), lines: [{ description: "Test benches", line_amount: usd(6000) }] }),
  rec(Invoice, { id: "test-wood-bill", direction: "received", status: "issued", supplier: "test-supplier", issue_date: "2026-02-22", due_date: "2026-03-24", payment_terms: "30 days", currency: "USD", payable_amount: usd(12000), lines: [{ description: "Test wood", line_amount: usd(12000) }] }),
  rec(Payment, { id: "test-wood-payment", direction: "outgoing", kind: "payment", status: "approved", invoice: "test-wood-bill", amount: usd(12000), requested_execution_date: "2026-03-10" }),
  rec(Obligation, { id: "test-payroll-tax", title: "Test payroll tax", kind: "tax", authority: "Test tax office", basis: "Test tax rule", recurrence: "monthly", due_date: "2026-03-15", prep_days: 5, owner: "test-founder", cure: "not-curable", status: "upcoming" }),
  rec(Policy, { id: "test-treasury-policy", status: "approved", title: "Test treasury policy", topic: "treasury", purpose: "Keep enough cash", scope: "All cash", owner: "test-founder", rules: [{ id: "keep", text: "Never plan to fall below the least cash" }], limits: least(2000), effective_from: "2026-01-01", review_date: "2027-01-01" }),
  rec(FinancialInstrument, { id: "test-credit-line", status: "active", kind: "loan", counterparty: "test-bank", limit: usd(20000), rate_percent: 9 }),
];

/** What the question rests on. Null leaves a choice or a reason out. */
interface Rests { readonly short: number; readonly chase: string | null; readonly delay: string | null; readonly rate: number | null; readonly tax: string | null; readonly keep: number | null }
const usual: Rests = { short: 3000, chase: "2026-03-20", delay: "2026-03-24", rate: 9, tax: "is due on 2026-03-15 and may not be late", keep: 2000 };
const left = (amount: number): string => `Cash ends the week ${Math.abs(amount)} USD ${amount < 0 ? "below" : "above"} nothing`;
const question = (over: Partial<Rests> = {}): Rec => {
  const r = { ...usual, ...over }, choices = [
    ...(r.chase === null ? [] : [{ id: "chase-test-sale-bill", label: `Ask test-buyer to pay 6000 USD now and not on ${r.chase}`, why: "It costs nothing but goodwill", frees: 6000 }]),
    ...(r.delay === null ? [] : [{ id: "delay-test-wood-bill", label: `Pay test-supplier 12000 USD on ${r.delay} and not on 2026-03-10`, why: "The terms of 30 days allow it", frees: 12000 }]),
    ...(r.rate === null ? [] : [{ id: "draw-test-credit-line", label: `Draw ${r.short} USD on test-credit-line at ${r.rate} percent a year`, why: "The line is open and covers the gap", frees: r.short }]),
  ];
  return rec(DecisionRecord, {
    id: "cash-2026-w11", status: "open", question: `Cash runs ${r.short} USD short in 2026-W11. What should move?`, decides: { record: "payment" }, due: "2026-03-09T00:00:00Z",
    candidates: choices.map(({ frees: _frees, ...c }) => ({ ...c, proposed_by: { kind: "agent" as const } })),
    outcomes: choices.map((c) => ({ id: c.id, projected: left(c.frees - r.short), by: "2026-W11" })),
    reasons: [
      ...(r.rate === null ? [] : [{ claim: `Borrowing costs ${r.rate} percent a year`, kind: "against" as const }]),
      ...(r.tax === null ? [] : [{ claim: `Test payroll tax ${r.tax}`, kind: "context" as const }]),
      ...(r.keep === null ? [] : [{ claim: `The policy keeps at least ${r.keep} USD`, kind: "context" as const }]),
    ],
  });
};
const owed = { "test-sale-bill": 6000, "test-wood-bill": 12000 }, days = { "chase-test-sale-bill": 11, "delay-test-wood-bill": 14 };
const asks = (over: Partial<Rests> = {}, says: Result["says"] = {}): Result => ({ leaves: [question(over)], says: { [SHORT]: { week: "2026-W11", short: over.short ?? 3000 }, [OWED]: owed, [DAYS]: days, ...says } });
const chaseOnly = { [DAYS]: { "chase-test-sale-bill": 11 } }, richer = { cash: { amount: 1200000, currency: "USD" } };

export const example: Example = {
  business,
  then: asks(),
  // A week on, the first week is over and only the second is still to be paid.
  anotherDay: { now: "2026-03-09T09:00:00Z", then: asks({ short: 2000 }) },
  missing: [
    { input: MoneySummary, set: null }, { input: Invoice, set: null }, { input: Payment, set: null }, { input: Obligation, set: null },
    // Only the bills already dated are left to go by, and the wood is paid in the same week.
    { input: Forecast, set: null, then: asks({ short: 2000 }) },
    { input: Policy, set: null, then: asks({ keep: null }) },
    { input: FinancialInstrument, set: null, then: asks({ rate: null }) },
  ],
  notGoodEnough: [
    { input: MoneySummary, set: { as_of: "2026-01-15T08:00:00Z" }, when: "the balance is more than six weeks old" },
    { input: Forecast, set: { lines: weeks() }, when: "the second week has no figure" },
    { input: Invoice, set: { due_date: undefined }, when: "the bills have no due date", then: asks({ chase: null, delay: null }, { [DAYS]: {} }) },
    { input: Payment, set: { invoice: undefined }, when: "the payment names no bill", then: asks({ delay: null }, chaseOnly) },
    { input: Obligation, set: { cure: undefined }, when: "nothing says what being late would cost", then: asks() },
    { input: Policy, set: { limits: undefined }, when: "the policy sets no least amount", then: asks({ keep: null }) },
    { input: FinancialInstrument, set: { limit: undefined }, when: "nothing says how much can be drawn", then: asks({ rate: null }) },
  ],
  changed: [
    { input: MoneySummary, set: richer, then: asks({ short: 1000 }) },
    { input: Forecast, set: { lines: weeks(13000) }, then: asks({ short: 4000 }) },
    { input: Invoice, set: { due_date: "2026-03-27" }, then: asks({ chase: "2026-03-27", delay: "2026-03-27" }, { [DAYS]: { "chase-test-sale-bill": 18, "delay-test-wood-bill": 17 } }) },
    { input: Payment, set: { status: "fulfilled", value_date: "2026-03-02" }, then: asks({ delay: null }, { ...chaseOnly, [OWED]: { "test-sale-bill": 6000, "test-wood-bill": 0 } }) },
    { input: Obligation, set: { due_date: "2026-03-12" }, then: asks({ tax: "is due on 2026-03-12 and may not be late" }) },
    { input: Policy, set: { limits: least(4000) }, then: asks({ keep: 4000 }) },
    { input: FinancialInstrument, set: { rate_percent: 11 }, then: asks({ rate: 11 }) },
  ],
  takenBack: [
    { input: MoneySummary, set: null },
    { input: Forecast, set: { status: "retired" }, then: asks({ short: 2000 }) },
    { input: Invoice, set: { status: "void" }, then: asks({ chase: null, delay: null }, { [DAYS]: {}, [OWED]: {} }) },
    { input: Payment, set: { status: "cancelled" }, then: asks({ delay: null }, chaseOnly) },
    { input: Obligation, set: { status: "not-applicable" }, then: asks({ tax: null }) },
    { input: Policy, set: { status: "retired" }, then: asks({ keep: null }) },
    { input: FinancialInstrument, set: { status: "retired" }, then: asks({ rate: null }) },
  ],
  answered: [{
    record: DecisionRecord, set: { status: "decided", answer: "Pay test-supplier later", decided_at: "2026-03-03T10:00:00Z", decided_by: "test-founder", provenance: { drafted_by: { kind: "agent" }, approved_by: "test-founder", approved_at: "2026-03-03T10:00:00Z", phase: "beachhead" } },
    input: MoneySummary, change: richer, leaves: [],
  }],
};
