// 9.5.3.5: last quarter's payroll tax return, asked of whoever files. The first month's tax is paid and the second's is not.
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { PayRun } from "../../../../records/types/pay-run.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { TaxRegistration } from "../../../../records/types/tax-registration.record.ts";
import { type Example, type Rec, rec } from "../example.ts";

const PEOPLE = "How many people were paid in the period", OWED = "What is still owed for the period after the payments made", MONTHS = "The tax owed month by month";
const usd = (value: number) => ({ value, currency: "USD" });
const line = (person: string, pay: number, registration?: string) => ({ person, gross: usd(pay), net: usd(pay * 0.9), items: [{ kind: "deduction" as const, code: "income-tax", description: "Test income tax held back", amount: usd(pay * 0.1), ...(registration ? { tax_registration: registration } : {}) }] });
const run = (month: string, lines: ReturnType<typeof line>[], employer: number): Rec => rec(PayRun, { id: `test-run-${month}`, status: "completed", period_start: `2025-${month}-01`, period_end: `2025-${month}-19`, pay_date: `2025-${month}-19`, currency: "USD", lines, employer_tax_total: usd(employer) });
const ana = line("test-ana", 4000, "test-payroll-tax"), ben = line("test-ben", 2000, "test-payroll-tax");

const DATES = { end: "2025-12-31", number: "TT-0042", due: "2026-01-31" };
/** The request, whose words follow the tax for the period, the number it is filed under and the dates. */
const asked = (tax: number, d: Partial<typeof DATES> = {}, basis: string[] = ["obligation/test-return", "tax-registration/test-payroll-tax"]): Rec => {
  const { end, number, due } = { ...DATES, ...d };
  return rec(Request, { id: "wants-filing-test-payroll-tax-2025-10", wants: "filing", about: `Sign and file the Test payroll tax return for 2025-10-01 to ${end} with Test Tax Office under ${number}, by ${due}. The tax for the period is ${tax} USD.`, from: "9.5.3.5", basis, raised: "2026-01-12", status: "requested" });
};
const says = (people: number, owed: number, months: Record<string, number>) => ({ [PEOPLE]: people, [OWED]: owed, [MONTHS]: months });
const asItWas = says(2, 1100, { "2025-11": 700, "2025-12": 1100 });
const higher = { employer_tax_total: usd(600) };

export const example: Example = {
  now: "2026-01-12T09:00:00Z",
  business: [
    run("11", [ana], 300), run("12", [ana, ben], 500),
    rec(Payment, { id: "test-tax-payment", direction: "outgoing", kind: "payment", status: "fulfilled", counterparty: "test-tax-office", amount: usd(700), value_date: "2025-12-05", tax_period: { tax_registration: "test-payroll-tax", period_start: "2025-10-01", period_end: "2025-12-31" } }),
    rec(TaxRegistration, { id: "test-payroll-tax", status: "active", tax_scheme: "payroll", scheme_name: "Test payroll tax", jurisdiction: "Testland", authority: "Test Tax Office", company_id: "TT-0042", registration_name: "Test Business LLC", filing_frequency: "quarterly", next_due: "2026-01-31" }),
    rec(Obligation, { id: "test-return", title: "File the test payroll tax return", kind: "filing", authority: "Test Tax Office", basis: "Test tax law, section 7", recurrence: "quarterly", due_date: "2026-01-31", prep_days: 10, owner: "test-founder", status: "upcoming" }),
  ],
  then: { leaves: [asked(1800)], says: asItWas },
  missing: [
    { input: PayRun, set: null }, { input: Payment, set: null }, { input: TaxRegistration, set: null },
    { input: Obligation, set: null, then: { leaves: [asked(1800, {}, ["tax-registration/test-payroll-tax"])], says: asItWas } },
  ],
  notGoodEnough: [
    { input: PayRun, set: { lines: [line("test-ana", 4000)] }, when: "a line of tax does not say which tax it belongs to" },
    { input: Payment, set: { tax_period: undefined }, when: "a payment to the tax office does not say which period it was for" },
    { input: TaxRegistration, set: { filing_frequency: undefined }, when: "it does not say how often a return is due" },
    { input: Obligation, set: { due_date: "2025-10-31" }, when: "its date is for the return before this one, and nobody has said whether that was filed" },
  ],
  changed: [
    { input: PayRun, set: higher, then: { leaves: [asked(2200)], says: says(2, 1500, { "2025-11": 1000, "2025-12": 1200 }) } },
    { input: Payment, set: { amount: usd(500) }, then: { leaves: [asked(1800)], says: says(2, 1300, { "2025-11": 700, "2025-12": 1100 }) } },
    { input: TaxRegistration, set: { company_id: "TT-0077" }, then: { leaves: [asked(1800, { number: "TT-0077" })], says: asItWas } },
    { input: Obligation, set: { due_date: "2026-02-15" }, then: { leaves: [asked(1800, { due: "2026-02-15" })], says: asItWas } },
  ],
  takenBack: [
    { input: PayRun, set: { status: "cancelled" }, then: { leaves: [asked(0)], says: says(0, -700, {}) } },
    { input: Payment, set: { returned: { on: "2026-01-08", reason: "The test bank sent it back" } }, then: { leaves: [asked(1800)], says: says(2, 1800, { "2025-11": 700, "2025-12": 1100 }) } },
    { input: TaxRegistration, set: { status: "retired", deregistered_on: "2025-12-20" }, then: { leaves: [asked(1800, { end: "2025-12-20" })], says: asItWas } },
    { input: Obligation, set: { status: "not-applicable" } },
  ],
  answered: [
    { record: Request, set: { status: "approved" }, input: Obligation, change: { due_date: "2026-02-15" }, leaves: [] },
    // The approved return would be filed 400 USD short, so a corrected one is asked for beside it.
    { record: Request, set: { status: "approved" }, input: PayRun, change: higher, leaves: [rec(Request, {
      id: "wants-filing-test-payroll-tax-2025-10-corrected-2200", wants: "filing", about: "Sign and file a corrected Test payroll tax return for 2025-10-01 to 2025-12-31 with Test Tax Office under TT-0042, by 2026-01-31. The tax for the period is 2200 USD.",
      from: "9.5.3.5", basis: ["obligation/test-return", "tax-registration/test-payroll-tax"], raised: "2026-01-12", status: "requested",
    })] },
  ],
};
