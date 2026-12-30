// 9.2.3.4: who owes what today. One old bill part paid and part written off, one late bill less a credit note, one bill not
// yet due, and one receipt that names no bill. Nothing is stored.
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const OWES = "What each customer owes", AGES = "How much is not yet due, and how late the rest is", LOOSE = "Money received that is not matched to a bill";
const LOST = "What was written off without naming a bill", MOST = "The share of the total owed by the customer who owes the most";
const usd = (value: number) => ({ value, currency: "USD" });
const bill = (id: string, customer: string, due_date: string, amount: number, credits?: string): Rec => rec(Invoice, {
  id, kind: credits ? "credit-note" : "invoice", ...(credits ? { original_invoice: credits } : {}), direction: "issued", status: "issued", customer, issue_date: "2025-12-20", due_date, currency: "USD", payable_amount: usd(amount), lines: [{ description: "Test benches", line_amount: usd(amount) }],
});
const receipt = (id: string, amount: number, invoice?: string): Rec => rec(Payment, { id, direction: "incoming", kind: "payment", status: "fulfilled", ...(invoice ? { invoice } : {}), value_date: "2026-02-10", amount: usd(amount), money_account: "test-account" });
const lost = (amount: number) => [{ account: "test-lost-debts", debit: usd(amount) }, { account: "test-receivables", credit: usd(amount), customer: "test-buyer" }];
const business: readonly Rec[] = [
  bill("test-bill-1", "test-buyer", "2026-01-19", 1900), bill("test-bill-2", "test-buyer-2", "2026-02-20", 2000), bill("test-credit-2", "test-buyer-2", "2026-02-20", 500, "test-bill-2"), bill("test-bill-3", "test-buyer-2", "2026-03-20", 500),
  receipt("test-receipt-1", 700, "test-bill-1"), receipt("test-receipt-2", 250),
  rec(JournalEntry, { id: "test-write-off", status: "issued", entry_date: "2026-02-25", period: "2026-02", source: "adjustment", source_record: "test-bill-1", lines: lost(700) }),
];
/** The list with this much still owed on the old bill of test-buyer. */
const list = (old: number, most: number, other: Readonly<Record<string, unknown>> = {}) => ({ leaves: [], says: {
  [OWES]: { ...(old ? { "test-buyer": old } : {}), "test-buyer-2": 2000 }, [AGES]: { "not yet due": 500, "1 to 30 days late": 1500, ...(old ? { "31 to 60 days late": old } : {}) }, [LOOSE]: 250, [LOST]: 0, [MOST]: most, ...other,
} });

export const example: Example = {
  business,
  then: list(500, 0.8),
  missing: [{ input: Invoice, set: null }, { input: Payment, set: null }, { input: JournalEntry, set: null, then: list(1200, 0.625, { [LOST]: null }) }],
  notGoodEnough: [
    { input: Invoice, set: { due_date: undefined }, when: "the bill has no due date", then: list(500, 0.8, { [AGES]: { "no due date": 2500 } }) },
    { input: Payment, set: { invoice: undefined }, when: "the receipt names no bill", then: list(1200, 0.625, { [LOOSE]: 950 }) },
    { input: JournalEntry, set: { source_record: undefined }, when: "the entry names no bill", then: list(1200, 0.625, { [LOST]: 700 }) },
  ],
  changed: [
    { input: Invoice, set: { due_date: "2026-03-10" }, then: list(500, 0.8, { [AGES]: { "not yet due": 2500 } }) },
    { input: Payment, set: { amount: usd(1200) }, then: list(0, 1, { [LOOSE]: 1200 }) },
    { input: JournalEntry, set: { lines: lost(1200) }, then: list(0, 1) },
  ],
  takenBack: [
    { input: Invoice, set: { status: "void" }, then: { leaves: [], says: { [OWES]: {}, [AGES]: {}, [LOOSE]: 950, [LOST]: 0, [MOST]: null } } },
    { input: Payment, set: { returned: { on: "2026-02-20", reason: "The test bank sent it back" } }, then: list(1200, 0.625, { [LOOSE]: 0 }) },
    { input: JournalEntry, set: { status: "void" }, then: list(1200, 0.625) },
  ],
};
