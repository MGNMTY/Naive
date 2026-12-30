// 9.10.3: a test business that keeps its books in dollars is owed euros. Little of it is covered, so a question is opened.
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { ExchangeRate } from "../../../../records/types/exchange-rate.record.ts";
import { FinancialInstrument } from "../../../../records/types/financial-instrument.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../records/types/ledger-account.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const FLOWS = "What is due to come in and go out in each currency, and when", CASH = "The cash held in each currency";
const OPEN = "The position left open after cover, in the business's own currency", MOVE = "What a bad move in the rate would cost";
const eur = (value: number) => ({ value, currency: "EUR" });
const cash = (value: number) => ({ lines: [{ account: "test-euro-cash", debit: eur(value) }, { account: "test-sales", credit: eur(value) }] });
const expected = (amount?: number) => ({ lines: [{ period: "2026-04", measure: "sales", ...(amount === undefined ? { quantity: 4 } : { amount: eur(amount) }) }] });
const limits = (value: number) => ({ limits: [{ id: "open-eur", name: "EUR", amount: { value, currency: "USD" } }, { id: "test-move", name: "Size of the move to test", text: "10%" }] });
const business = [
  rec(Invoice, { id: "test-bill-eur", direction: "issued", status: "issued", customer: "test-buyer", issue_date: "2026-02-10", due_date: "2026-04-30", currency: "EUR", payable_amount: eur(50000), lines: [{ description: "Test benches", line_amount: eur(50000) }] }),
  rec(Payment, { id: "test-part-paid", direction: "incoming", kind: "payment", status: "fulfilled", invoice: "test-bill-eur", amount: eur(10000), money_account: "test-euro-bank", value_date: "2026-02-20", requested_execution_date: "2026-02-20" }),
  rec(LedgerAccount, { id: "test-euro-cash", status: "active", code: "1010", name: "Test euro cash", account_type: "asset", currency: "EUR", money_account: "test-euro-bank" }),
  rec(JournalEntry, { id: "test-euro-receipt", status: "issued", entry_date: "2026-02-20", source: "bank-statement", ...cash(5000) }),
  rec(Forecast, { id: "test-sales-forecast", status: "approved", kind: "sales", scenario: "base", period_start: "2026-04-01", period_end: "2026-06-30", ...expected(20000) }),
  rec(ExchangeRate, { id: "test-eur-usd", base_currency: "EUR", quote_currency: "USD", rate: 1.25, rate_date: "2026-03-02", kind: "spot", source: "Test central bank" }),
  rec(FinancialInstrument, { id: "test-forward", status: "active", kind: "hedge", derivative_type: "forward", counterparty: "test-bank", principal: eur(5000), maturity_date: "2026-04-30", contract_rate: { base_currency: "EUR", quote_currency: "USD", rate: 1.2 } }),
  rec(Policy, { id: "test-treasury-policy", status: "approved", title: "Test treasury policy", topic: "treasury", purpose: "Say how much currency risk is carried", scope: "All money in other currencies", owner: "test-founder", rules: [{ id: "forwards", text: "Cover only with forwards that end with the bill" }], ...limits(20000), effective_from: "2026-01-01", review_date: "2027-01-01" }),
];
const sales = "Another 20000 EUR of sales is expected in April and is not counted";
/** The question, from what is open in dollars and the most the policy allows. Null is no limit, and then a person decides without one. */
const question = (open: number, at: string, most: number | null = 20000, forecast = sales, held = true): Rec => rec(DecisionRecord, {
  id: "hedge-eur-2026-03-02", question: "How much of our open EUR do we cover before 2026-04-30?", status: "open", due: "2026-04-30T00:00:00Z",
  options: [...(most === null ? [] : [`Cover ${open - most} USD of it, which leaves the ${most} USD the policy allows`]), `Cover all ${open} USD of it`, "Cover nothing and carry the risk"],
  reasons: [
    { claim: most === null ? `EUR worth ${open} USD is open at ${at}, and no policy says how much may be` : `EUR worth ${open} USD is open at ${at}, more than the ${most} USD the policy allows`, kind: "for", citations: [{ ref: "finance/invoices/test-bill-eur.json" }] },
    ...(held ? [{ claim: "The forward we hold fixes 1.2, which is below the rate today", kind: "against" as const, citations: [{ ref: "finance/instruments/test-forward.json" }] }] : []),
    { claim: forecast, kind: "context", citations: [{ ref: "finance/exchange-rates/test-eur-usd.json" }] },
  ],
  provenance: { drafted_by: { kind: "agent" } },
});
const euros = (bill: number, sold: number | null = 20000) => ({ EUR: { ...(bill ? { "2026-04-30": bill } : {}), ...(sold === null ? {} : { "2026-04": sold }) } });
const says = (open: number, o: { readonly flows?: unknown; readonly cash?: unknown; readonly move?: null } = {}) => ({ [FLOWS]: o.flows ?? euros(40000), [CASH]: o.cash ?? { EUR: 5000 }, [OPEN]: { EUR: open }, [MOVE]: o.move === null ? null : { EUR: open / 10 } });
const noPolicy = { leaves: [question(50000, "1.25", null)], says: says(50000, { move: null }) };
const noSales = (why: string) => ({ leaves: [question(50000, "1.25", 20000, why)], says: says(50000, { flows: euros(40000, null) }) });
const dearer = { rate: 1.3, rate_date: "2026-03-03" };

export const example: Example = {
  business,
  then: { leaves: [question(50000, "1.25")], says: says(50000) },
  missing: [
    { input: Invoice, set: null }, { input: Payment, set: null }, { input: LedgerAccount, set: null }, { input: JournalEntry, set: null },
    { input: Forecast, set: null, then: noSales("No forecast was looked at, so expected sales are not counted") },
    { input: ExchangeRate, set: null }, { input: FinancialInstrument, set: null }, { input: Policy, set: null, then: noPolicy },
  ],
  notGoodEnough: [
    { input: Invoice, set: { due_date: undefined }, when: "the bill has no due date" },
    { input: Payment, set: { invoice: undefined }, when: "the receipt names no bill" },
    { input: LedgerAccount, set: { currency: undefined }, when: "the bank account does not say its currency" },
    { input: JournalEntry, set: { lines: [{ account: "test-euro-cash" }, { account: "test-sales" }] }, when: "the entry gives no amount" },
    { input: Forecast, set: expected(), when: "the forecast counts benches and gives no money", then: noSales("The forecast gives no amount of money, so expected sales are not counted") },
    { input: ExchangeRate, set: { source: undefined }, when: "the rate does not say where it was read" },
    { input: FinancialInstrument, set: { maturity_date: undefined }, when: "the cover does not say when it ends" },
    { input: Policy, set: { limits: undefined }, when: "the policy gives no figure", then: noPolicy },
  ],
  changed: [
    { input: Invoice, set: { payable_amount: eur(70000) }, then: { leaves: [question(75000, "1.25")], says: says(75000, { flows: euros(60000) }) } },
    { input: Payment, set: { amount: eur(20000) }, then: { leaves: [question(37500, "1.25")], says: says(37500, { flows: euros(30000) }) } },
    { input: LedgerAccount, set: { currency: "USD" }, then: { leaves: [question(43750, "1.25")], says: says(43750, { cash: { USD: 5000 } }) } },
    { input: JournalEntry, set: cash(9000), then: { leaves: [question(55000, "1.25")], says: says(55000, { cash: { EUR: 9000 } }) } },
    { input: Forecast, set: expected(30000), then: { leaves: [question(50000, "1.25", 20000, "Another 30000 EUR of sales is expected in April and is not counted")], says: says(50000, { flows: euros(40000, 30000) }) } },
    { input: ExchangeRate, set: dearer, then: { leaves: [question(52000, "1.3")], says: says(52000) } },
    { input: FinancialInstrument, set: { principal: eur(15000) }, then: { leaves: [question(37500, "1.25")], says: says(37500) } },
    { input: Policy, set: limits(30000), then: { leaves: [question(50000, "1.25", 30000)], says: says(50000) } },
  ],
  takenBack: [
    { input: Invoice, set: { status: "void" }, then: { leaves: [], says: says(0, { flows: euros(0) }) } },
    { input: Payment, set: { status: "cancelled" }, then: { leaves: [question(62500, "1.25")], says: says(62500, { flows: euros(50000) }) } },
    { input: LedgerAccount, set: { status: "retired" }, then: { leaves: [question(43750, "1.25")], says: says(43750, { cash: {} }) } },
    { input: JournalEntry, set: { status: "void" }, then: { leaves: [question(43750, "1.25")], says: says(43750, { cash: {} }) } },
    { input: Forecast, set: { status: "retired" }, then: noSales("The forecast was withdrawn, so expected sales are not counted") },
    { input: ExchangeRate, set: null },
    { input: FinancialInstrument, set: { status: "retired" }, then: { leaves: [question(56250, "1.25", 20000, sales, false)], says: says(56250) } },
    { input: Policy, set: { status: "retired" }, then: noPolicy },
  ],
  // What was decided stands while the rate goes on moving. The figures show what is open now.
  answered: [{
    record: DecisionRecord, set: { status: "decided", answer: "Cover 30000 USD of it, which leaves the 20000 USD the policy allows", decided_at: "2026-03-03T10:00:00Z", decided_by: "test-founder", provenance: { drafted_by: { kind: "agent" }, approved_by: "test-founder", approved_at: "2026-03-03T10:00:00Z", phase: "beachhead" } },
    input: ExchangeRate, change: dearer, leaves: [],
  }],
};
