// 9.5.3.1: two exempt benefits weighed for the year in a business of two people, one of whom earns past the wage base.
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { PayRun } from "../../../../records/types/pay-run.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { TaxRegistration } from "../../../../records/types/tax-registration.record.ts";
import { type Example, type Rec, type Result, rec } from "../example.ts";

const COST = "The payroll tax the year would cost with no plan";
const usd = (value: number) => ({ value, currency: "USD" });
const line = (person: string, pay: number) => ({ person, gross: usd(pay), net: usd(pay * 0.8) });
const run = (month: string): Rec => rec(PayRun, { id: `test-run-${month}`, status: "completed", period_start: `2026-${month}-01`, period_end: `2026-${month}-28`, pay_date: `2026-${month}-28`, currency: "USD", lines: [line("test-ana", 5000), line("test-ben", 3000)], employer_tax_total: usd(800) });
const limits = (transit?: number) => [
  { id: "transit", name: "Test transit passes, for each person in a year", ...(transit ? { amount: usd(transit) } : {}), basis: "Test tax rule 12" },
  { id: "meals", name: "Test meals, for each person in a year", amount: usd(1000), basis: "Test tax rule 15" },
];
const TAX = "Employer payroll tax was 800 USD in each month so far, at 10 percent";
const candidate = (id: string, label: string, most: number) => ({ id, label, why: `Everyone who works here may have it, up to ${most} USD a year`, proposed_by: { kind: "agent" as const, id: "9.5.3.1" } });
const outcome = (id: string, saves: number) => ({ id, projected: `${saves} USD less employer payroll tax`, measure: "The payroll tax that would have been owed without it", by: "2026-12-31" });
/** The plan as it is opened. Every figure in it follows the limits, the rate and what has been paid. Ana earns past the wage base with no benefit, so only what Ben is given saves tax. */
const plan = ({ transit = 2000, saves = [200, 100] as readonly [number, number], tax = TAX, due = "2026-03-31T00:00:00Z" as string | undefined } = {}): Rec => rec(DecisionRecord, {
  id: "payroll-tax-plan-2026", question: "Which lawful savings on Test payroll tax does the business use in 2026?", status: "open", ...(due ? { due } : {}),
  candidates: [candidate("transit", "Test transit passes", transit), candidate("meals", "Test meals", 1000)],
  reasons: [
    { claim: tax, kind: "for", citations: [{ ref: "finance/pay-runs/test-run-01.json" }, { ref: "finance/pay-runs/test-run-02.json" }] },
    { claim: "A benefit above the limit in Test tax rule 12 or Test tax rule 15 counts as taxed pay", kind: "against", citations: [{ ref: "legal/policies/test-benefits.json" }] },
  ],
  outcomes: [outcome("transit", saves[0]), outcome("meals", saves[1])],
});
const then = (leaves: readonly Rec[], cost: number | null = 8600): Result => ({ leaves, says: { [COST]: cost } });
const lowerRate = plan({ saves: [160, 80], tax: "Employer payroll tax was 800 USD in each month so far, and the rate is now 8 percent" });

export const example: Example = {
  business: [
    run("01"), run("02"),
    rec(Policy, { id: "test-benefits", status: "approved", title: "Test benefits policy", topic: "labour", purpose: "Say which benefits may be offered", scope: "Everyone who works here", owner: "test-founder", rules: [{ id: "everyone", text: "A benefit is offered to everyone or to nobody", basis: "Test tax rule 11" }], limits: limits(2000), effective_from: "2026-01-01", review_date: "2027-01-01" }),
    rec(TaxRegistration, { id: "test-payroll-tax", status: "active", tax_scheme: "payroll", scheme_name: "Test payroll tax", jurisdiction: "Testland", rate_percent: 10, wage_base: { amount: usd(50000), year: 2026 } }),
    rec(Obligation, { id: "test-election", title: "Choose the exempt test benefits", kind: "election", authority: "Test Tax Office", basis: "Test tax law, section 5", recurrence: "annual", due_date: "2026-03-31", prep_days: 14, owner: "test-founder", status: "upcoming" }),
  ],
  then: then([plan()]),
  missing: [PayRun, Policy, TaxRegistration, Obligation].map((input) => ({ input, set: null })),
  notGoodEnough: [
    { input: PayRun, set: { employer_tax_total: undefined }, when: "the runs have no total for employer tax", then: then([plan({ tax: "The runs so far give no total for employer tax, so it is worked out from the pay at 10 percent" })]) },
    { input: Policy, set: { limits: limits() }, when: "a benefit has no limit for this year" },
    { input: TaxRegistration, set: { rate_percent: undefined }, when: "the rate of the tax is not written" },
    { input: Obligation, set: { due_date: "2026-02-15" }, when: "its date has passed and nobody has said whether the election was made" },
  ],
  changed: [
    { input: PayRun, set: { employer_tax_total: usd(850) }, then: then([plan({ tax: "Employer payroll tax was 850 USD in each month so far, at 10 percent" })]) },
    { input: Policy, set: { limits: limits(3000) }, then: then([plan({ transit: 3000, saves: [300, 100] })]) },
    { input: TaxRegistration, set: { rate_percent: 8 }, then: then([lowerRate], 6880) },
    { input: Obligation, set: { due_date: "2026-04-30" }, then: then([plan({ due: "2026-04-30T00:00:00Z" })]) },
  ],
  takenBack: [
    { input: PayRun, set: { status: "cancelled" } },
    { input: Policy, set: { status: "retired" } },
    { input: TaxRegistration, set: { status: "retired" }, then: then([], null) },
    { input: Obligation, set: { status: "not-applicable" }, then: then([{ ...plan(), value: Object.fromEntries(Object.entries(plan().value).filter(([k]) => k !== "due")) }]) },
  ],
  answered: [{
    record: DecisionRecord, set: { status: "decided", answer: "transit", decided_at: "2026-03-03T10:00:00Z", decided_by: "test-founder", provenance: { drafted_by: { kind: "agent" }, approved_by: "test-founder", approved_at: "2026-03-03T10:00:00Z", phase: "beachhead" } },
    input: TaxRegistration, change: { rate_percent: 8 }, leaves: [],
  }],
};
