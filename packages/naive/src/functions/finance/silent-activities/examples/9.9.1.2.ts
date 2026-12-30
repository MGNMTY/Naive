// 9.9.1.2: the tax plan for one year. Buying a test saw this year lowers the profit that is taxed, so the founder is asked whether to.
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { TaxRegistration } from "../../../../records/types/tax-registration.record.ts";
import { type Example, type Rec, type Result, rec } from "../what-an-activity-writes.ts";

const TAX = "The tax expected for each tax and place, before and after the steps", DATES = "When each instalment is due, and how much it should be";
const ASKED = "How does the test business deal with tax in 2026 in US?", ANSWER = "Use only reliefs the law plainly gives";
const strategy = rec(DecisionRecord, {
  id: "tax-strategy-2026", question: ASKED, status: "decided", answer: ANSWER, decided_at: "2026-01-10T10:00:00Z", decided_by: "test-founder",
  provenance: { drafted_by: { kind: "agent" }, approved_by: "test-founder", approved_at: "2026-01-10T10:00:00Z", phase: "beachhead" },
});
const usd = (value: number) => ({ value, currency: "USD" });
/** The taxable profit of each quarter as things are, and of the last quarter once the saw is bought. */
const lines = (quarter: number, last: number) => ["2026-Q1", "2026-Q2", "2026-Q3", "2026-Q4"].flatMap((period) => [
  { period, measure: "taxable profit", amount: usd(quarter) },
  { period, measure: "taxable profit after: buy the test saw this year", amount: usd(period === "2026-Q4" ? last : quarter) },
]);
const forecast = rec(Forecast, {
  id: "test-forecast-2026", status: "approved", kind: "cash", scenario: "base", period_start: "2026-01-01", period_end: "2026-12-31", currency: "USD",
  assumptions: ["The test school orders twelve benches a quarter"], lines: lines(10000, 5000),
});
const registration = rec(TaxRegistration, { id: "test-income-tax", status: "active", tax_scheme: "corporate-income", scheme_name: "Test income tax", jurisdiction: "US", rate_percent: 21, filing_frequency: "quarterly", next_due: "2026-04-15" });
const duty = rec(Obligation, { id: "test-income-tax-instalment", title: "Test income tax instalment", kind: "tax", authority: "Test Revenue Service", basis: "Test Tax Code section 6655", recurrence: "quarterly", due_date: "2026-04-15", prep_days: 10, owner: "test-founder", status: "upcoming" });

interface Facts { readonly chose?: string; readonly rate?: number; readonly before?: number; readonly after?: number; readonly tax?: number; readonly saves?: number; readonly due?: string | null }
const plan = ({ chose = ANSWER, rate = 21, before = 40000, after = 35000, tax = 8400, saves = 1050, due = "2026-04-15" }: Facts = {}): Rec => rec(DecisionRecord, {
  id: "tax-plan-2026", question: "Which steps does the business take to lower its tax for 2026, on the base forecast?", status: "open", ...(due ? { due: `${due}T00:00:00Z` } : {}),
  candidates: [
    { id: "buy-the-test-saw-this-year", label: "Buy the test saw this year", why: `It lowers the profit taxed at ${rate} percent from ${before} to ${after} USD`, proposed_by: { kind: "agent", id: "finance-agent" } },
    { id: "no-step", label: "Take no step", why: `The tax stays at ${tax} USD and no cash goes into a saw`, proposed_by: { kind: "agent", id: "finance-agent" } },
  ],
  reasons: [
    { claim: `Asked "${ASKED}", the founder chose: ${chose}. The cost of a tool is such a relief`, kind: "for", citations: [{ ref: "decisions/tax-strategy-2026.decision.json" }] },
    { claim: `At ${rate} percent the saving is real only if this holds: The test school orders twelve benches a quarter`, kind: "against", citations: [{ ref: "finance/forecasts/test-forecast-2026.json" }] },
  ],
  outcomes: [{ id: "buy-the-test-saw-this-year", projected: `${saves} USD less tax`, by: "2026-12-31", measure: `The tax for 2026 without the step, which is ${tax} USD` }],
});
const FIRST = ["2026-04-15", "2026-07-15", "2026-10-15", "2027-01-15"];
const says = (before: number, after: number, dates: readonly string[] = FIRST) => ({ [TAX]: { "test-income-tax": { before, after } }, [DATES]: dates.map((due) => ({ due, amount: before / 4 })) });
const first: Result = { leaves: [plan()], says: says(8400, 7350) };
const worse = { lines: lines(5000, 4000) }, worsePlan = plan({ before: 20000, after: 19000, tax: 4200, saves: 210 }), chose = "Use every relief the law allows, and pay an adviser where it is unclear";

export const example: Example = {
  business: [strategy, forecast, registration, duty],
  then: first,
  // With no duty listed, the registration gives the same dates.
  missing: [{ input: DecisionRecord, set: null }, { input: Forecast, set: null }, { input: TaxRegistration, set: null }, { input: Obligation, set: null, then: first }],
  notGoodEnough: [
    { input: DecisionRecord, set: { answer: null }, when: "the strategy does not say how far the business may go" },
    { input: Forecast, set: { lines: [{ period: "2026-Q1", measure: "taxable profit" }] }, when: "a line has no amount" },
    { input: TaxRegistration, set: { rate_percent: undefined }, when: "the registration gives no rate" },
    { input: Obligation, set: { due_date: "2026-01-15" }, when: "its date has passed and nobody has said whether it was met" },
  ],
  changed: [
    { input: DecisionRecord, set: { answer: chose }, then: { ...first, leaves: [plan({ chose })] } },
    { input: Forecast, set: worse, then: { leaves: [worsePlan], says: says(4200, 3990) } },
    { input: TaxRegistration, set: { rate_percent: 25 }, then: { leaves: [plan({ rate: 25, tax: 10000, saves: 1250 })], says: says(10000, 8750) } },
    { input: Obligation, set: { due_date: "2026-04-30" }, then: { leaves: [plan({ due: "2026-04-30" })], says: says(8400, 7350, ["2026-04-30", "2026-07-30", "2026-10-30", "2027-01-30"]) } },
  ],
  takenBack: [
    { input: DecisionRecord, set: { status: "withdrawn" } },
    { input: Forecast, set: { status: "retired" } },
    { input: TaxRegistration, set: { status: "retired" } },
    { input: Obligation, set: { status: "not-applicable" }, then: { leaves: [plan({ due: null })], says: says(8400, 7350, []) } },
  ],
  answered: [{
    record: DecisionRecord, set: { status: "decided", answer: "buy-the-test-saw-this-year", decided_at: "2026-03-03T10:00:00Z", decided_by: "test-founder", provenance: { drafted_by: { kind: "agent" }, approved_by: "test-founder", approved_at: "2026-03-03T10:00:00Z", phase: "beachhead" } },
    input: Forecast, change: worse, leaves: [],
  }],
};
