// 9.9.2.2: one month's sales tax at home. One bill, one cash sale and a payment made ahead, and whoever files is asked to file it.
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { Filing } from "../../../../records/types/filing.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { TaxRegistration } from "../../../../records/types/tax-registration.record.ts";
import { type Example, type Rec, type Result, rec } from "../what-an-activity-writes.ts";

const TAX = "The tax for the period line by line, before and after credits and payments already made";
const usd = (value: number) => ({ value, currency: "USD" });
const registration = rec(TaxRegistration, { id: "test-sales-tax", status: "active", tax_scheme: "sales-and-use", scheme_name: "Test sales tax", jurisdiction: "US-TX", company_id: "TEST-3200", registration_name: "Test Workshop Inc", rate_percent: 8, filing_frequency: "monthly", next_due: "2026-03-20" });
const duty = rec(Obligation, { id: "test-sales-tax-return", title: "Test sales tax return", kind: "tax", authority: "Test Comptroller", basis: "Test Tax Code section 151", recurrence: "monthly", due_date: "2026-03-20", prep_days: 5, owner: "test-founder", status: "upcoming" });
const bill = rec(Invoice, {
  id: "test-bill", direction: "issued", status: "issued", kind: "invoice", customer: "test-buyer", issue_date: "2026-02-10", supply_date: "2026-02-09", currency: "USD",
  lines: [{ description: "Test benches", quantity: 4, unit_price: usd(250), line_amount: usd(1000), tax_percent: 8 }], tax_total: usd(80), payable_amount: usd(1080),
});
/** A sale over the counter, which has no bill, so its tax stands only in the books. */
const sold = (net: number, tax: number) => [{ account: "test-cash", debit: usd(net + tax) }, { account: "test-sales", credit: usd(net) }, { account: "test-sales-tax-owed", credit: usd(tax) }];
const entry = rec(JournalEntry, { id: "test-cash-sale", status: "issued", entry_date: "2026-02-21", period: "2026-02", source: "payment", lines: sold(200, 16) });
const ahead = rec(Payment, { id: "test-tax-ahead", status: "fulfilled", direction: "outgoing", kind: "payment", amount: usd(20), value_date: "2026-02-25", tax_period: { tax_registration: "test-sales-tax", period_start: "2026-02-01", period_end: "2026-02-28" } });

interface Facts { readonly tax?: number; readonly due?: string; readonly authority?: boolean; readonly scheme?: string; readonly last?: boolean }
const file = ({ tax = 96, due = "2026-03-20", authority = true, scheme = "Test sales tax", last = false }: Facts = {}): Rec => rec(Request, {
  id: requestIdFor(Filing, { type: TaxRegistration, id: "test-sales-tax" }, "2026-02-28"), wants: "filing", from: "9.9.2.2", raised: "2026-03-02", status: "requested",
  about: `Sign and file the ${scheme} return for 2026-02${authority ? " with the Test Comptroller" : ""} by ${due}. The tax for the period is ${tax} USD.${last ? " It is the last return, because the registration has ended." : ""}`,
  basis: [...(authority ? ["obligation/test-sales-tax-return"] : []), "tax-registration/test-sales-tax"],
});
const says = (lines: Readonly<Record<string, number>>, before: number, after: number) => ({ [TAX]: { lines, before, after } });
const first = says({ "test-bill": 80, "test-cash-sale": 16 }, 96, 76);
const files = (f: Facts): Result => ({ leaves: [file(f)], says: first });
const more = { lines: [{ description: "Test benches", quantity: 6, unit_price: usd(250), line_amount: usd(1500), tax_percent: 8 }], tax_total: usd(120) };
const corrected = rec(Request, {
  id: requestIdFor(Filing, { type: TaxRegistration, id: "test-sales-tax-tax-136" }, "2026-02-28"), wants: "filing", from: "9.9.2.2", raised: "2026-03-02", status: "requested", basis: ["obligation/test-sales-tax-return", "tax-registration/test-sales-tax"],
  about: "Correct the Test sales tax return for 2026-02 with the Test Comptroller. The tax for the period is now 136 USD.",
});

export const example: Example = {
  business: [registration, duty, bill, entry, ahead],
  then: files({}),
  missing: [
    { input: TaxRegistration, set: null }, { input: JournalEntry, set: null }, { input: Invoice, set: null }, { input: Payment, set: null },
    { input: Obligation, set: null, then: files({ authority: false }) },
  ],
  notGoodEnough: [
    { input: TaxRegistration, set: { filing_frequency: undefined }, when: "nothing says how often the return is due" },
    { input: JournalEntry, set: { source: undefined }, when: "the entry does not say what it was for" },
    { input: Invoice, set: { tax_total: undefined }, when: "the bill does not show its tax" },
    { input: Payment, set: { tax_period: undefined }, when: "the payment does not say which period it was for" },
    { input: Obligation, set: { due_date: "2026-02-20" }, when: "its date has passed and nobody has said whether it was met" },
  ],
  changed: [
    { input: TaxRegistration, set: { scheme_name: "Test sales and use tax" }, then: files({ scheme: "Test sales and use tax" }) },
    { input: JournalEntry, set: { lines: sold(300, 24) }, then: { leaves: [file({ tax: 104 })], says: says({ "test-bill": 80, "test-cash-sale": 24 }, 104, 84) } },
    { input: Invoice, set: more, then: { leaves: [file({ tax: 136 })], says: says({ "test-bill": 120, "test-cash-sale": 16 }, 136, 116) } },
    { input: Payment, set: { amount: usd(30) }, then: { leaves: [file()], says: says({ "test-bill": 80, "test-cash-sale": 16 }, 96, 66) } },
    { input: Obligation, set: { due_date: "2026-03-23" }, then: files({ due: "2026-03-23" }) },
  ],
  takenBack: [
    { input: TaxRegistration, set: { status: "retired" }, then: files({ last: true }) },
    { input: JournalEntry, set: { status: "void" }, then: { leaves: [file({ tax: 80 })], says: says({ "test-bill": 80 }, 80, 60) } },
    { input: Invoice, set: { status: "void" }, then: { leaves: [file({ tax: 16 })], says: says({ "test-cash-sale": 16 }, 16, -4) } },
    { input: Payment, set: { returned: { on: "2026-02-27", reason: "The test bank sent it back" } }, then: { leaves: [file()], says: says({ "test-bill": 80, "test-cash-sale": 16 }, 96, 96) } },
    { input: Obligation, set: { status: "not-applicable" } },
  ],
  // The return may be filed already, so silence would leave the authority with too little tax. A corrected one is asked for beside it.
  answered: [{ record: Request, set: { status: "approved" }, input: Invoice, change: more, leaves: [corrected] }],
};
