// 9.2.1.6: the credit and collections report for February 2026, the last full month. Two customers, three bills, one part
// payment, one small write-off, one credit decision and one matter in court. Nothing is stored.
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { LegalMatter } from "../../../../records/types/legal-matter.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const FLOW = "What was owed at the start, billed, collected and still owed at the end", LOOSE = "What was received that is matched to no standing bill", LATE = "What is overdue, by how late it is";
const LOST = "What was written off as lost", DECIDED = "Which credit decisions were taken, and the answer each got", COURT = "How much of what is overdue is owed by a customer in an open legal matter";
const usd = (value: number) => ({ value, currency: "USD" });
const bill = (id: string, customer: string, issue_date: string, due_date: string, amount: number): Rec => rec(Invoice, {
  id, direction: "issued", status: "issued", customer, issue_date, due_date, currency: "USD", payable_amount: usd(amount), lines: [{ description: "Test benches", line_amount: usd(amount) }],
});
const lost = (amount: number) => [{ account: "test-lost-debts", debit: usd(amount) }, { account: "test-receivables", credit: usd(amount), customer: "test-buyer" }];
const business: readonly Rec[] = [
  bill("test-bill-1", "test-buyer", "2025-12-20", "2026-01-19", 2000), bill("test-bill-2", "test-buyer-2", "2026-02-03", "2026-02-17", 3000), bill("test-bill-3", "test-buyer", "2026-02-10", "2026-03-12", 1000),
  rec(Payment, { id: "test-receipt-1", direction: "incoming", kind: "payment", status: "fulfilled", invoice: "test-bill-1", value_date: "2026-02-20", amount: usd(1500), money_account: "test-account" }),
  rec(DecisionRecord, { id: "credit-test-buyer-2", question: "How much credit does test-buyer-2 get?", status: "decided", answer: "3000 USD", decided_at: "2026-02-02T10:00:00Z", decided_by: "test-founder" }),
  rec(JournalEntry, { id: "test-write-off", status: "issued", entry_date: "2026-02-25", period: "2026-02", source: "adjustment", source_record: "test-bill-1", lines: lost(100) }),
  rec(LegalMatter, { id: "test-matter", name: "Test claim for bill 2", matter_type: "litigation", status: "open", counterparty: "test-buyer-2" }),
];
const flow = (collected: number, end: number, billed = 4000, start = 2000) => ({ start, billed, collected, end });
const first = { [FLOW]: flow(1500, 4400), [LOOSE]: 0, [LATE]: { "1 to 30 days": 3000, "31 to 60 days": 400 }, [LOST]: 100, [DECIDED]: { "credit-test-buyer-2": "3000 USD" }, [COURT]: { "test-buyer-2": 3000 } };
const says = (other: Readonly<Record<string, unknown>> = {}) => ({ leaves: [], says: { ...first, ...other } });
/** Bill 1 with nothing written off it. */
const whole = { [FLOW]: flow(1500, 4500), [LATE]: { "1 to 30 days": 3000, "31 to 60 days": 500 } };

export const example: Example = {
  business,
  then: says(),
  missing: [
    { input: Invoice, set: null },
    { input: Payment, set: null },
    { input: DecisionRecord, set: null, then: says({ [DECIDED]: null }) },
    { input: JournalEntry, set: null, then: says({ ...whole, [LOST]: null }) },
    { input: LegalMatter, set: null, then: says({ [COURT]: null }) },
  ],
  notGoodEnough: [
    { input: Invoice, set: { due_date: undefined }, when: "the bill has no due date", then: says({ [LATE]: { "no due date": 4400 }, [COURT]: {} }) },
    { input: Payment, set: { invoice: undefined }, when: "the receipt names no bill", then: says({ [FLOW]: flow(0, 5900), [LOOSE]: 1500, [LATE]: { "1 to 30 days": 3000, "31 to 60 days": 1900 } }) },
    { input: DecisionRecord, set: { answer: "Yes, give them some credit" }, when: "the answer names no amount", then: says({ [DECIDED]: { "credit-test-buyer-2": "Yes, give them some credit" } }) },
    { input: JournalEntry, set: { source_record: undefined }, when: "the entry names no bill", then: says(whole) },
    { input: LegalMatter, set: { counterparty: undefined }, when: "the matter does not say who it is with", then: says({ [COURT]: {} }) },
  ],
  changed: [
    { input: Invoice, set: { due_date: "2026-02-25" }, then: says({ [LATE]: { "1 to 30 days": 4400 } }) },
    { input: Payment, set: { amount: usd(1000) }, then: says({ [FLOW]: flow(1000, 4900), [LATE]: { "1 to 30 days": 3000, "31 to 60 days": 900 } }) },
    { input: DecisionRecord, set: { answer: "2000 USD" }, then: says({ [DECIDED]: { "credit-test-buyer-2": "2000 USD" } }) },
    { input: JournalEntry, set: { lines: lost(200) }, then: says({ [FLOW]: flow(1500, 4300), [LATE]: { "1 to 30 days": 3000, "31 to 60 days": 300 }, [LOST]: 200 }) },
    { input: LegalMatter, set: { counterparty: "test-buyer" }, then: says({ [COURT]: { "test-buyer": 400 } }) },
  ],
  takenBack: [
    { input: Invoice, set: { status: "void" }, then: says({ [FLOW]: flow(0, 0, 0, 0), [LOOSE]: 1500, [LATE]: {}, [COURT]: {} }) },
    { input: Payment, set: { returned: { on: "2026-02-24", reason: "The test bank sent it back" } }, then: says({ [FLOW]: flow(0, 5900), [LATE]: { "1 to 30 days": 3000, "31 to 60 days": 1900 } }) },
    { input: DecisionRecord, set: { status: "withdrawn" }, then: says({ [DECIDED]: {} }) },
    { input: JournalEntry, set: { status: "void" }, then: says({ ...whole, [LOST]: 0 }) },
    { input: LegalMatter, set: { status: "withdrawn" }, then: says({ [COURT]: {} }) },
  ],
};
