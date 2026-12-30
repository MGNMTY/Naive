// 9.7.5.4: a customer owes 9000 USD on two bills and paid an earlier one ten days late. They were allowed 6000 and someone
// signed for 2000 of it. Nothing is stored.
import { Contract } from "../../../../records/types/contract.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { type Example, type Rec, type Result, rec } from "../what-an-activity-writes.ts";

const OWED = "What each customer owes now, and how much of it is late", DAYS = "How many days late the customer usually pays";
const OVER = "How much more each customer owes than they were allowed, after what backs the debt";
const usd = (value: number) => ({ value, currency: "USD" });
const bill = (id: string, due_date: string, amount: number): Rec => rec(Invoice, {
  id, direction: "issued", status: "issued", customer: "test-buyer", issue_date: "2026-01-15", due_date, currency: "USD", payable_amount: usd(amount), lines: [{ description: "Test benches", line_amount: usd(amount) }],
});
const business = [
  bill("test-bill-1", "2026-01-31", 3000), bill("test-bill-2", "2026-02-20", 5000), bill("test-bill-3", "2026-03-20", 4000),
  rec(Payment, { id: "test-receipt", direction: "incoming", kind: "payment", status: "fulfilled", invoice: "test-bill-1", amount: usd(3000), value_date: "2026-02-10" }),
  rec(Contract, { id: "test-security", status: "issued", title: "Test promise to pay for the test buyer", counterparty: "test-buyer", contract_type: "other", amount: usd(2000), starts: "2026-01-01", ends: "2026-12-31", terms: [{ id: "pay", kind: "obligation", text: "The test owner pays if the test buyer does not.", on: "them" }] }),
  rec(DecisionRecord, { id: "credit-test-buyer", question: "How much credit does the test buyer get?", status: "decided", answer: "6000 USD, payable in 30 days", decided_by: "test-founder", decided_at: "2026-01-10T10:00:00Z", provenance: { drafted_by: { kind: "agent" }, approved_by: "test-founder", approved_at: "2026-01-10T10:00:00Z", phase: "beachhead" } }),
];
const says = (owed: number, late: number, days: number | null, over: number | null): Result => ({ leaves: [], says: { [OWED]: { "test-buyer": { owed, late } }, [DAYS]: days === null ? {} : { "test-buyer": days }, [OVER]: over === null ? null : { "test-buyer": over } } });

export const example: Example = {
  business,
  then: says(9000, 5000, 10, 1000),
  missing: [{ input: Contract, set: null }, { input: Invoice, set: null }, { input: Payment, set: null }, { input: DecisionRecord, set: null }],
  notGoodEnough: [
    { input: Contract, set: { amount: undefined }, when: "nothing says how much is backed" },
    { input: Invoice, set: { due_date: undefined }, when: "the bills have no due date", then: says(9000, 0, null, 1000) },
    { input: Payment, set: { invoice: undefined }, when: "the receipt names no bill" },
    { input: DecisionRecord, set: { answer: "Yes, on the usual terms" }, when: "the answer gives no figure" },
  ],
  changed: [
    { input: Contract, set: { amount: usd(500) }, then: says(9000, 5000, 10, 2500) },
    { input: Invoice, set: { due_date: "2026-02-15" }, then: says(9000, 9000, -5, 1000) },
    { input: Payment, set: { amount: usd(2000) }, then: says(10000, 6000, 10, 2000) },
    { input: DecisionRecord, set: { answer: "4000 USD, payable in 30 days" }, then: says(9000, 5000, 10, 3000) },
  ],
  takenBack: [
    { input: Contract, set: { status: "void" }, then: says(9000, 5000, 10, 3000) },
    { input: Invoice, set: { status: "void" }, then: { leaves: [], says: { [OWED]: {}, [DAYS]: {}, [OVER]: {} } } },
    { input: Payment, set: { returned: { on: "2026-02-25", reason: "The test bank sent it back" } }, then: says(12000, 8000, null, 4000) },
    { input: DecisionRecord, set: { status: "withdrawn" }, then: says(9000, 5000, 10, null) },
  ],
};
