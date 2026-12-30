// 9.4.2.5: the test press was finished ten days late and cost 1000 USD more than agreed. What it has earned and made since
// is added to the approval, beside what the approval expected.
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const COST = "What it cost in the end against its budget", LATE = "How many days late or early it finished", EARNED = "What it has earned since, against what was forecast";
const usd = (value: number) => ({ value, currency: "USD" });
const cost = (value: number) => ({ account: "test-press-cost", debit: usd(value), project: "test-press" }), income = (value: number) => ({ account: "test-sales", credit: usd(value), project: "test-press" });
const entry = (id: string, period: string, line: ReturnType<typeof cost> | ReturnType<typeof income>): Rec => rec(JournalEntry, { id, status: "issued", entry_date: `${period}-20`, period, lines: [line, "debit" in line ? { account: "test-bank", credit: line.debit } : { account: "test-bank", debit: line.credit }] });
const month = (period: string, amount: number) => ({ period, measure: "income", amount: usd(amount), source: "Three test buyers" });
type Found = { readonly actual: string; readonly result: "met" | "partly" | "missed"; readonly evidence: readonly string[] };
const approval = (benefit?: Found, money?: Found): Rec => {
  const add = (f?: Found) => f ? { actual: f.actual, result: f.result, recorded_at: "2026-03-02T00:00:00Z", evidence: [...f.evidence] } : {};
  return rec(DecisionRecord, {
    id: "invest-test-press", question: "Should the business put 10000 USD into Test press?", status: "decided", answer: "Approve 10000 USD", decided_at: "2025-09-01T10:00:00Z", decided_by: "test-founder", provenance: { drafted_by: { kind: "agent" }, approved_by: "test-founder", approved_at: "2025-09-01T10:00:00Z", phase: "beachhead" },
    outcomes: [{ id: "benefit-1", projected: "More test parts made each day, to reach 40", by: "2026-02-28", measure: "test-parts-a-day", ...add(benefit) }, { id: "money", projected: "3000 USD of income, as the forecast expects", by: "2026-02-28", ...add(money) }],
  });
};
const PARTS: Found = { actual: "42", result: "met", evidence: ["metric-reading/test-reading"] };
const MONEY: Found = { actual: "2400 USD", result: "partly", evidence: ["journal-entry/test-income-1", "journal-entry/test-income-2"] };
const figures = (other: Readonly<Record<string, unknown>> = {}) => ({ [COST]: { "test-press": { cost: 11000, budget: 10000 } }, [LATE]: { "test-press": 10 }, [EARNED]: { "test-press": { earned: 2400, expected: 2800 } }, ...other });
const both = approval(PARTS, MONEY), says = (other: Readonly<Record<string, unknown>> = {}) => ({ leaves: [both], says: figures(other) });
const noForecast = says({ [EARNED]: { "test-press": { earned: 2400, expected: 3000 } } }), moneyOnly = { leaves: [approval(undefined, MONEY)], says: figures() };

export const example: Example = {
  business: [
    rec(Project, { id: "test-press", name: "Test press", kind: "capital", purpose: "Press test parts in house", status: "completed", decision: "invest-test-press", sponsor: "test-founder", budget: usd(10000), ends: "2025-12-31", milestones: [{ id: "opening", name: "Test opening", due: "2025-12-31", met: "2026-01-10" }], benefits: [{ what: "More test parts made each day", metric: "test-parts-a-day", target: 40 }] }),
    approval(),
    entry("test-cost-1", "2025-11", cost(11000)), entry("test-income-1", "2026-01", income(1400)), entry("test-income-2", "2026-02", income(1000)),
    rec(Forecast, { id: "test-press-case", project: "test-press", status: "approved", kind: "sales", scenario: "base", period_start: "2026-01-01", period_end: "2026-03-31", currency: "USD", lines: [month("2026-01", 1300), month("2026-02", 1500), month("2026-03", 1600)] }),
    rec(MetricReading, { id: "test-reading", metric: "test-parts-a-day", as_of: "2026-02-15", value: 42, scenario: "actual" }),
  ],
  then: says(),
  missing: [{ input: Project, set: null }, { input: DecisionRecord, set: null }, { input: JournalEntry, set: null }, { input: Forecast, set: null, then: noForecast }, { input: MetricReading, set: null }],
  notGoodEnough: [
    { input: Project, set: { benefits: undefined }, when: "no benefit was written down", then: moneyOnly },
    { input: DecisionRecord, set: { outcomes: undefined }, when: "the approval does not say what was expected", then: { leaves: [], says: figures() } },
    { input: JournalEntry, set: { lines: [{ account: "test-sales", credit: usd(1000) }, { account: "test-bank", debit: usd(1000) }] }, when: "the entries name no project" },
    { input: Forecast, set: { lines: [month("all", 2900)] }, when: "the forecast is not split by month", then: says({ [EARNED]: { "test-press": { earned: 2400, expected: 2900 } } }) },
    { input: MetricReading, set: { as_of: "2025-12-01" }, when: "the reading was taken before the finish", then: moneyOnly },
  ],
  changed: [
    { input: Project, set: { milestones: [{ id: "opening", name: "Test opening", due: "2025-12-31", met: "2026-01-20" }] }, then: says({ [LATE]: { "test-press": 20 } }) },
    { input: DecisionRecord, set: { answer: "Approve 10000 USD, paid in two parts" }, then: { leaves: [], says: figures() } },
    { input: JournalEntry, set: { lines: [cost(4000), income(1500)] }, then: { leaves: [approval(PARTS, { ...MONEY, actual: "3000 USD", result: "met" })], says: figures({ [COST]: { "test-press": { cost: 12000, budget: 10000 } }, [EARNED]: { "test-press": { earned: 3000, expected: 2800 } } }) } },
    { input: Forecast, set: { status: "superseded" }, then: says() },
    { input: MetricReading, set: { value: 30 }, then: { leaves: [approval({ ...PARTS, actual: "30", result: "partly" }, MONEY)], says: figures() } },
  ],
  takenBack: [
    { input: Project, set: { status: "active" }, then: { leaves: [], says: { [COST]: {}, [LATE]: {}, [EARNED]: {} } } },
    { input: DecisionRecord, set: { status: "withdrawn" }, then: { leaves: [], says: figures() } },
    { input: JournalEntry, set: { status: "void" }, then: { leaves: [approval(PARTS, { actual: "0 USD", result: "missed", evidence: [] })], says: figures({ [COST]: { "test-press": { cost: 0, budget: 10000 } }, [EARNED]: { "test-press": { earned: 0, expected: 2800 } } }) } },
    { input: Forecast, set: { status: "retired" }, then: noForecast },
    { input: MetricReading, set: { scenario: "forecast" }, then: moneyOnly },
  ],
};
