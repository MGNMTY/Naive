// 9.2.1.7: a person decided to stop a customer's credit. Finance asks marketing and sales, who keep the customer record,
// to do it, and says which two bills are unpaid and what must be paid for the credit to come back.
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { Customer } from "../../../../records/types/customer.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { givenUp, givenUpOn } from "./a-bill-given-up.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const PAY = "What the customer must pay for credit to come back";
const usd = (value: number) => ({ value, currency: "USD" });
const bill = (n: number, due_date: string, amount: number): Rec => rec(Invoice, {
  id: `test-bill-${n}`, direction: "issued", status: "issued", invoice_number: `TB-00${n}`, customer: "test-buyer", issue_date: "2026-01-02", due_date, currency: "USD", payable_amount: usd(amount), lines: [{ description: "Test benches", line_amount: usd(amount) }],
});
const REASON = "Two test bills are late and the test buyer gives no date";
const business: readonly Rec[] = [
  rec(DecisionRecord, { id: "credit-review-test-buyer", question: "What credit should test-buyer have from now on?", status: "decided", answer: "Stop the credit", reasons: [{ claim: REASON, kind: "against" }], decided_at: "2026-03-01T10:00:00Z", decided_by: "test-founder" }),
  rec(Customer, { id: "test-buyer", name: "Test Buyer", party: "test-buyer-org" }),
  bill(1, "2026-02-01", 2000), bill(2, "2026-02-15", 3000),
  rec(Payment, { id: "test-receipt-1", direction: "incoming", kind: "payment", status: "fulfilled", invoice: "test-bill-1", value_date: "2026-02-10", amount: usd(500), money_account: "test-account" }),
  givenUp("test-buyer"),
];
const asked = (about: string): Rec => rec(Request, {
  id: requestIdFor(Customer, { type: DecisionRecord, id: "credit-review-test-buyer" }), wants: "customer", about, from: "9.2.1.7", basis: ["decision-record/credit-review-test-buyer", "invoice/test-bill-1", "invoice/test-bill-2"], raised: "2026-03-02", status: "requested",
});
const stopped = (first: number, second: number, name = "Test Buyer") => ({
  leaves: [asked(`Stop the credit of ${name} (test-buyer). Why: ${REASON}. Unpaid: TB-001, due 2026-02-01, ${first} USD; TB-002, due 2026-02-15, ${second} USD. The credit can come back once ${first + second} USD is paid.`)], says: { [PAY]: { "test-buyer": first + second } },
});

const off = givenUpOn("test-bill-2", stopped(1500, 3000), stopped(1500, 2500));

export const example: Example = {
  business,
  then: stopped(1500, 3000),
  missing: [{ input: DecisionRecord, set: null }, { input: Customer, set: null }, { input: Invoice, set: null }, { input: Payment, set: null }, off.missing],
  notGoodEnough: [
    { input: DecisionRecord, set: { answer: "Talk about it next month" }, when: "the answer does not say stop or restore" },
    { input: Customer, set: { name: undefined }, when: "the customer record holds no name" },
    { input: Invoice, set: { status: "disputed" }, when: "the customer disputes the bill" },
    { input: Payment, set: { invoice: undefined }, when: "the receipt names no bill" },
    off.notGoodEnough,
  ],
  changed: [
    { input: DecisionRecord, set: { answer: "Restore the credit", reasons: [{ claim: "The test buyer agreed to pay in three parts", kind: "for" }] }, then: { leaves: [asked("Restore the credit of Test Buyer (test-buyer). Why: The test buyer agreed to pay in three parts.")], says: { [PAY]: {} } } },
    { input: Customer, set: { name: "Test Buyer Group" }, then: stopped(1500, 3000, "Test Buyer Group") },
    { input: Invoice, set: { payable_amount: usd(2500) }, then: stopped(2000, 2500) },
    { input: Payment, set: { amount: usd(1200) }, then: stopped(800, 3000) },
    off.changed,
  ],
  takenBack: [
    { input: DecisionRecord, set: { status: "withdrawn" }, then: { leaves: [], says: { [PAY]: {} } } },
    { input: Customer, set: null },
    { input: Invoice, set: { status: "void" } },
    { input: Payment, set: { returned: { on: "2026-02-20", reason: "The test bank sent it back" } }, then: stopped(2000, 3000) },
    off.takenBack,
  ],
  // A request a person approved is not reworded. What is still owed is worked out afresh whenever somebody asks.
  answered: [{ record: Request, set: { status: "approved" }, input: Payment, change: { amount: usd(1200) }, leaves: [] }],
};
