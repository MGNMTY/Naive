// 9.5.3.4: the figures of two people's tax statements for last year, one paid twice and saving for a pension, one paid once.
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { PayRun } from "../../../../records/types/pay-run.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { TaxRegistration } from "../../../../records/types/tax-registration.record.ts";
import { type Example, type Rec, rec } from "../example.ts";

const YEAR = "Each person's pay that counts for each tax, the tax held back and the benefits reported, for the year";
const says = (year: unknown) => ({ leaves: [], says: { [YEAR]: year } });
const usd = (value: number) => ({ value, currency: "USD" });
type Taxed = ("income-tax" | "social-security")[];
/** One person's line: pay, a tenth of it held back as income tax, and what they save for a pension, which lowers the pay income tax counts. */
const line = (person: string, pay: number, saved: number, taxable: Taxed | undefined = ["income-tax", "social-security"]) => ({
  person, gross: usd(pay), net: usd(pay * 0.9 - saved),
  items: [
    { kind: "earning" as const, code: "salary", description: "Test salary", amount: usd(pay), taxable_for: taxable },
    { kind: "deduction" as const, code: "income-tax", description: "Test income tax held back", amount: usd(pay * 0.1), tax_registration: "test-payroll-tax" },
    ...(saved ? [{ kind: "deduction" as const, code: "pension", description: "Test pension savings", amount: usd(saved), taxable_for: ["income-tax"] satisfies Taxed as Taxed }] : []),
  ],
});
const untold = line("test-ana", 4000, 0), [salary, ...others] = untold.items;
const run = (month: string, lines: ReturnType<typeof line>[]): Rec => rec(PayRun, { id: `test-run-${month}`, status: "completed", period_start: `2025-${month}-01`, period_end: `2025-${month}-30`, pay_date: `2025-${month}-30`, currency: "USD", lines });
const ana = { id: "test-ana", name: "Test Ana Alder", role: "Test joiner" }, ben = { id: "test-ben", name: "Test Ben Birch", role: "Test driver" };
const asItWas = says({
  "test-ana": { counts: { "income-tax": 7600, "social-security": 8000 }, held: { "income-tax": 800 }, reported: { pension: 400 } },
  "test-ben": { counts: { "income-tax": 2000, "social-security": 2000 }, held: { "income-tax": 200 }, reported: {} },
});

export const example: Example = {
  now: "2026-01-12T09:00:00Z",
  business: [
    run("11", [line("test-ana", 4000, 200)]), run("12", [line("test-ana", 4000, 200), line("test-ben", 2000, 0)]),
    rec(People, { venture: "test-business", mode: "team", people: [ana, ben] }),
    rec(TaxRegistration, { id: "test-payroll-tax", status: "active", tax_scheme: "payroll", scheme_name: "Test payroll tax", jurisdiction: "Testland", company_id: "TT-0042", registration_name: "Test Business LLC" }),
    rec(Obligation, { id: "test-statements", title: "Give each person their yearly test tax statement", kind: "report", authority: "Test Tax Office", basis: "Test tax law, section 9", recurrence: "annual", due_date: "2026-01-31", prep_days: 10, owner: "test-founder", status: "upcoming" }),
  ],
  then: asItWas,
  missing: [{ input: PayRun, set: null }, { input: People, set: null }, { input: TaxRegistration, set: null }, { input: Obligation, set: null, then: asItWas }],
  notGoodEnough: [
    { input: PayRun, set: { lines: [{ ...untold, items: [{ ...salary, taxable_for: undefined }, ...others] }] }, when: "a line of pay does not say which taxes count it" },
    { input: People, set: { people: [{ ...ana, name: "Ana" }] }, when: "only a first name is held" },
    { input: TaxRegistration, set: { registration_name: undefined }, when: "the name the authority holds is not written" },
    { input: Obligation, set: { due_date: "2025-01-31" }, when: "its date is last year's, and nobody has said whether those statements were given" },
  ],
  changed: [
    { input: PayRun, set: { lines: [line("test-ana", 5000, 0)] }, then: says({ "test-ana": { counts: { "income-tax": 10000, "social-security": 10000 }, held: { "income-tax": 1000 }, reported: {} } }) },
    { input: People, set: { people: [{ ...ana, name: "Test Ana Ash" }, ben] }, then: asItWas },
    { input: TaxRegistration, set: { company_id: "TT-0077" }, then: asItWas },
    { input: Obligation, set: { due_date: "2026-02-15" }, then: asItWas },
  ],
  takenBack: [
    { input: PayRun, set: { status: "cancelled" }, then: says({}) },
    { input: People, set: { people: [ben] }, then: asItWas },
    { input: TaxRegistration, set: { status: "retired" }, then: asItWas },
    { input: Obligation, set: { status: "not-applicable" }, then: asItWas },
  ],
};
