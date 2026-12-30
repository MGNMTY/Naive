// 9.9.2.3: a year's income tax in one country abroad, where a customer held the tax back. The home registration sets how much of it counts at home.
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { ExchangeRate } from "../../../../records/types/exchange-rate.record.ts";
import { Filing } from "../../../../records/types/filing.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { TaxRegistration } from "../../../../records/types/tax-registration.record.ts";
import { type Example, type Rec, type Result, rec } from "../what-an-activity-writes.ts";

const HELD = "Tax held back in each country, and how much of it can be set against tax at home, which is never more than the tax at home on the same income";
const eur = (value: number) => ({ value, currency: "EUR" });
const home = rec(TaxRegistration, { id: "test-home-income-tax", status: "active", tax_scheme: "corporate-income", scheme_name: "Test income tax", jurisdiction: "US", rate_percent: 21, filing_frequency: "annual", next_due: "2026-04-15", nexus: [{ kind: "incorporation", detail: "The test company was formed there" }] });
const abroad = rec(TaxRegistration, { id: "test-german-income-tax", status: "active", tax_scheme: "corporate-income", scheme_name: "Test German income tax", jurisdiction: "DE", company_id: "TEST-49", rate_percent: 15, filing_frequency: "annual", next_due: "2026-05-31", nexus: [{ kind: "stock", detail: "Test benches kept in Hamburg" }] });
const duty = rec(Obligation, { id: "test-german-return", title: "Test German income tax return", kind: "tax", authority: "Test Finanzamt", basis: "Test German Tax Act section 31", recurrence: "annual", due_date: "2026-05-31", prep_days: 20, owner: "test-founder", status: "upcoming" });
const sale = (value: number) => [{ description: "Test benches sent from Hamburg", quantity: 1, unit_price: eur(value), line_amount: eur(value) }];
const bill = rec(Invoice, { id: "test-german-bill", direction: "issued", status: "issued", customer: "test-german-buyer", issue_date: "2025-11-04", currency: "EUR", lines: sale(1000), tax_total: eur(0), payable_amount: eur(1000) });
const held = (value: number) => [{ account: "test-tax-held-back", debit: eur(value) }, { account: "test-receivables", credit: eur(value) }];
const entry = rec(JournalEntry, { id: "test-tax-held-back-entry", status: "issued", entry_date: "2025-12-01", period: "2025", source: "invoice", source_record: "test-german-bill", exchange_rate: "test-eur-usd-2025", lines: held(150) });
const rate = rec(ExchangeRate, { id: "test-eur-usd-2025", base_currency: "EUR", quote_currency: "USD", rate: 1.1, rate_date: "2025-12-31", kind: "average", period_start: "2025-01-01", period_end: "2025-12-31", source: "Test central bank" });

const REST = " That is the rate on what was sold there. Take the costs of those sales off first, which the records do not tell apart by country.";
interface Facts { readonly tax?: number; readonly due?: string; readonly authority?: boolean; readonly last?: boolean }
const file = ({ tax = 150, due = "2026-05-31", authority = true, last = false }: Facts = {}): Rec => rec(Request, {
  id: requestIdFor(Filing, { type: TaxRegistration, id: "test-german-income-tax" }, "2025-12-31"), wants: "filing", from: "9.9.2.3", raised: "2026-03-02", status: "requested",
  about: `Sign and file the Test German income tax return for 2025 in DE${authority ? " with the Test Finanzamt" : ""} by ${due}. The tax for the period is ${tax} EUR.${REST}${last ? " It is the last return, because the registration has ended." : ""}`,
  basis: [...(authority ? ["obligation/test-german-return"] : []), "tax-registration/test-german-income-tax"],
});
/** What was held back and what of it counts at home, both in US dollars. */
const says = (paid: number, counts: number) => ({ [HELD]: { DE: { held_back: paid, counts_at_home: counts } } });
const files = (f: Facts): Result => ({ leaves: [file(f)], says: says(165, 165) });
const less = { lines: sale(500) };
const corrected = rec(Request, {
  id: requestIdFor(Filing, { type: TaxRegistration, id: "test-german-income-tax-tax-75" }, "2025-12-31"), wants: "filing", from: "9.9.2.3", raised: "2026-03-02", status: "requested", basis: ["obligation/test-german-return", "tax-registration/test-german-income-tax"],
  about: `Correct the Test German income tax return for 2025 in DE with the Test Finanzamt. The tax for the period is now 75 EUR.${REST}`,
});

export const example: Example = {
  business: [home, abroad, duty, bill, entry, rate],
  // 1000 EUR of income is 1100 USD, on which the tax at home would be 231, so all 165 held back counts.
  then: files({}),
  missing: [
    { input: TaxRegistration, set: null }, { input: JournalEntry, set: null }, { input: Invoice, set: null }, { input: ExchangeRate, set: null },
    { input: Obligation, set: null, then: files({ authority: false }) },
  ],
  notGoodEnough: [
    { input: TaxRegistration, set: { rate_percent: undefined }, when: "the registration gives no rate" },
    { input: JournalEntry, set: { source_record: undefined }, when: "the entry names no bill, so nothing says which country held the tax back" },
    { input: Invoice, set: { customer: undefined }, when: "the bill does not say who the customer is" },
    { input: ExchangeRate, set: { kind: "spot" }, when: "it is one day's rate and the authority wants the average" },
    { input: Obligation, set: { due_date: "2025-05-31" }, when: "its date has passed and nobody has said whether it was met" },
  ],
  changed: [
    { input: TaxRegistration, set: { rate_percent: 10 }, then: { leaves: [file({ tax: 100 })], says: says(165, 110) } },
    { input: JournalEntry, set: { lines: held(200) }, then: { leaves: [file()], says: says(220, 220) } },
    { input: Invoice, set: less, then: { leaves: [file({ tax: 75 })], says: says(165, 115.5) } },
    { input: ExchangeRate, set: { rate: 1.2 }, then: { leaves: [file()], says: says(180, 180) } },
    { input: Obligation, set: { due_date: "2026-07-31" }, then: files({ due: "2026-07-31" }) },
  ],
  takenBack: [
    { input: TaxRegistration, set: { status: "retired" }, then: files({ last: true }) },
    { input: JournalEntry, set: { status: "void" }, then: { leaves: [file()], says: says(0, 0) } },
    { input: Invoice, set: { status: "void" }, then: { leaves: [file({ tax: 0 })], says: says(165, 0) } },
    { input: ExchangeRate, set: null },
    { input: Obligation, set: { status: "not-applicable" } },
  ],
  // The return may be filed already, so silence would leave a wrong one with the authority. A corrected one is asked for beside it.
  answered: [{ record: Request, set: { status: "approved" }, input: Invoice, change: less, leaves: [corrected] }],
};
