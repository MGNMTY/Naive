// 9.3.4.7: a statistics office wants a yearly return, so its lines are filled from the statement and it is asked to be filed.
// The stock is valued by judgement, so its line is marked as an estimate.
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { Filing } from "../../../../records/types/filing.record.ts";
import { FinancialStatement } from "../../../../records/types/financial-statement.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { TaxRegistration } from "../../../../records/types/tax-registration.record.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const LINES = "The amount for each line of the form, and which are estimates";
const usd = (value: number) => ({ value, currency: "USD" });
const figures = (sales: number, mapped = true) => ({ figures: [
  { line: "Sales", ...(mapped ? { taxonomy_element: "Revenues" } : {}), amount: usd(sales) }, { line: "Stock", taxonomy_element: "InventoryNet", amount: usd(800) },
] });
const statement = rec(FinancialStatement, { id: "test-year-statement", kind: "notes", status: "approved", basis: "accrual", period_start: "2025-01-01", period_end: "2025-12-31", currency: "USD", entity: "test-business", ...figures(12000), disclosures: [{ topic: "estimate-or-judgement", text: "Stock is valued at what the test mugs should fetch" }] });
const duty = rec(Obligation, { id: "test-survey", title: "Test yearly survey", kind: "report", authority: "Test Statistics Office", basis: "Test Statistics Act, section 4", recurrence: "annual", due_date: "2026-04-30", prep_days: 20, owner: "test-founder", status: "upcoming" });
const number = rec(TaxRegistration, { id: "test-registration", status: "active", tax_scheme: "corporate-income", jurisdiction: "Testland", authority: "Test Tax Office", company_id: "TEST-0042", registration_name: "Test Business LLC" });
const ask = (day: string, under: string): Rec => rec(Request, {
  id: requestIdFor(Filing, { type: Obligation, id: "test-survey" }, "2025-12-31"), wants: "filing", about: `Sign Test yearly survey for the period to 2025-12-31 and file it with Test Statistics Office by ${day}, under the number ${under}. Test Statistics Act, section 4 requires it.`,
  from: "9.3.4.7", basis: ["test-survey", "test-year-statement"], raised: "2026-03-02", status: "requested",
});
const form = (sales: number) => ({ [LINES]: { Revenues: { amount: sales, estimate: false }, InventoryNet: { amount: 800, estimate: true } } });
const later = { due_date: "2026-05-31" };

export const example: Example = {
  business: [duty, statement, number],
  then: { leaves: [ask("2026-04-30", "TEST-0042")], says: form(12000) },
  missing: [{ input: Obligation, set: null }, { input: FinancialStatement, set: null }, { input: TaxRegistration, set: null }],
  notGoodEnough: [
    { input: Obligation, set: { due_date: "2025-04-30" }, when: "the date on the duty has passed" },
    { input: FinancialStatement, set: figures(12000, false), when: "a figure does not say which line of the form it fills" },
    { input: TaxRegistration, set: { registration_name: undefined }, when: "the number has no name beside it to check" },
  ],
  changed: [
    { input: Obligation, set: later, then: { leaves: [ask("2026-05-31", "TEST-0042")], says: form(12000) } },
    { input: FinancialStatement, set: figures(12500), then: { leaves: [], says: form(12500) } },
    { input: TaxRegistration, set: { company_id: "TEST-0077" }, then: { leaves: [ask("2026-04-30", "TEST-0077")], says: form(12000) } },
  ],
  takenBack: [{ input: Obligation, set: { status: "not-applicable" } }, { input: FinancialStatement, set: { status: "retired" } }, { input: TaxRegistration, set: { status: "retired" } }],
  answered: [{ record: Request, set: { status: "approved" }, input: Obligation, change: later, leaves: [] }],
};
