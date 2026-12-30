// 9.9.2.6: one test return, filed on time and 6 more than the books, and a second state with stock and no registration in force.
import { Filing } from "../../../../records/types/filing.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { TaxRegistration } from "../../../../records/types/tax-registration.record.ts";
import { type Example, type Result, rec } from "../what-an-activity-writes.ts";

const ON_TIME = "Each return due, with what was on time, late or still open", GAPS = "Places where the business has a tie and no registration in force", APART = "The difference between each return and the books";
const usd = (value: number) => ({ value, currency: "USD" });
const duty = rec(Obligation, { id: "test-return-january", title: "Test sales tax return for January", kind: "tax", authority: "Test Comptroller", basis: "Test Tax Code section 151", recurrence: "once", due_date: "2026-02-20", prep_days: 5, owner: "test-founder", cure: "late-fee", status: "met", last_met: "2026-02-18", evidence: "TEST-RECEIPT-1" });
const filed = rec(Filing, { id: "test-filing-january", status: "issued", title: "Test sales tax return, January 2026", kind: "tax-return", authority: "Test Comptroller", form: "TEST-114", obligation: "test-return-january", period_start: "2026-01-01", period_end: "2026-01-31", due: "2026-02-20", filed_on: "2026-02-18", filed_by: "test-founder", amount: usd(96), confirmation: "TEST-RECEIPT-1" });
const texas = rec(TaxRegistration, { id: "test-texas-sales-tax", status: "active", tax_scheme: "sales-and-use", jurisdiction: "US-TX", next_due: "2026-03-20", obligation: "test-return-january", nexus: [{ kind: "premises", detail: "The test workshop in Austin", since: "2025-09-01" }] });
const oklahoma = rec(TaxRegistration, { id: "test-oklahoma-sales-tax", status: "proposed", tax_scheme: "sales-and-use", jurisdiction: "US-OK", nexus: [{ kind: "stock", detail: "Test benches kept in Tulsa", since: "2026-01-12" }] });
const books = (tax: number) => [{ account: "test-sales", debit: usd(tax) }, { account: "test-sales-tax-owed", credit: usd(tax) }];
const entry = rec(JournalEntry, { id: "test-tax-january", status: "issued", entry_date: "2026-01-31", period: "2026-01", source: "invoice", lines: books(90) });
const paid = rec(Payment, { id: "test-tax-payment-january", status: "fulfilled", direction: "outgoing", kind: "payment", amount: usd(96), value_date: "2026-02-18", confirmation: "TEST-RECEIPT-1", tax_period: { tax_registration: "test-texas-sales-tax", period_start: "2026-01-01", period_end: "2026-01-31" } });

const tulsa = { "US-OK": ["Test benches kept in Tulsa"] }, both = { "US-TX": ["The test workshop in Austin"], ...tulsa };
/** What the return shows above what the books hold, and above what was paid. */
const apart = (from_books: number, from_paid: number) => ({ "test-filing-january": { from_books, from_paid } });
const says = (state: Readonly<Record<string, string>>, gaps: unknown = tulsa, difference: unknown = apart(6, 0)): Result => ({ leaves: [], says: { [ON_TIME]: state, [GAPS]: gaps, [APART]: difference } });
const onTime = { "test-return-january": "on time" }, first = says(onTime);

export const example: Example = {
  business: [duty, filed, texas, oklahoma, entry, paid],
  then: first,
  missing: [
    // With no duty listed, the next date on a registration stands in for it, and nothing is filed for that date yet.
    { input: Obligation, set: null, then: says({ "test-texas-sales-tax": "still open" }) },
    { input: Filing, set: null }, { input: TaxRegistration, set: null },
    { input: JournalEntry, set: null, then: says(onTime, tulsa, null) },
    { input: Payment, set: null },
  ],
  notGoodEnough: [
    { input: Obligation, set: { evidence: undefined }, when: "it says it was met and names no proof" },
    { input: Filing, set: { confirmation: undefined }, when: "it says filed and nothing proves it was received" },
    { input: TaxRegistration, set: { nexus: undefined }, when: "nothing says what ties the business to the place" },
    { input: JournalEntry, set: { source: undefined }, when: "the entry does not say what raised it", then: first },
    { input: Payment, set: { tax_period: undefined }, when: "the payment does not say which tax and period it was for" },
  ],
  changed: [
    { input: Obligation, set: { due_date: "2026-02-15" }, then: says({ "test-return-january": "late" }) },
    { input: Filing, set: { amount: usd(100) }, then: says(onTime, tulsa, apart(10, 4)) },
    { input: TaxRegistration, set: { status: "active" }, then: says(onTime, {}) },
    { input: JournalEntry, set: { lines: books(96) }, then: says(onTime, tulsa, apart(0, 0)) },
    { input: Payment, set: { amount: usd(90) }, then: says(onTime, tulsa, apart(6, 6)) },
  ],
  takenBack: [
    { input: Obligation, set: { status: "not-applicable" }, then: says({}) },
    { input: Filing, set: { status: "void" }, then: says({ "test-return-january": "still open" }, tulsa, {}) },
    { input: TaxRegistration, set: { status: "retired" }, then: says(onTime, both) },
    { input: JournalEntry, set: { status: "void" }, then: says(onTime, tulsa, apart(96, 0)) },
    { input: Payment, set: { returned: { on: "2026-02-24", reason: "The test bank sent it back" } }, then: says(onTime, tulsa, apart(6, 96)) },
  ],
};
