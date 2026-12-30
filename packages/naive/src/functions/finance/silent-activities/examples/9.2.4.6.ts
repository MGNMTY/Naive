// 9.2.4.6: the business chose new terms for a debt, so the old bill is to become a loan and the agreement is asked for.
// When it chooses a lawyer instead, both are dropped and a legal matter is asked for.
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { Contract } from "../../../../records/types/contract.record.ts";
import { Customer } from "../../../../records/types/customer.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { FinancialInstrument } from "../../../../records/types/financial-instrument.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { LegalMatter } from "../../../../records/types/legal-matter.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { givenUp, givenUpOn } from "./a-bill-given-up.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const DEBT = "The debt to restate, before any interest both sides agree";
const usd = (value: number) => ({ value, currency: "USD" });
const bill = rec(Invoice, {
  id: "test-bill-7", direction: "issued", status: "issued", customer: "test-cafe", invoice_number: "TEST-107", issue_date: "2026-01-11", due_date: "2026-02-10", currency: "USD",
  lines: [{ description: "Twelve test benches", line_amount: usd(4000) }], payable_amount: usd(4000),
});
const paid = (id: string, value_date: string, amount: number): Rec => rec(Payment, { id, direction: "incoming", kind: "payment", status: "fulfilled", invoice: "test-bill-7", value_date, requested_execution_date: value_date, amount: usd(amount), money_account: "test-account" });
const cafe = rec(Customer, { id: "test-cafe", name: "Test Cafe", party: "test-cafe-llc" });
const choice = rec(DecisionRecord, {
  id: "default-test-bill-7", question: "What do we do about bill TEST-107, which test-cafe did not pay?", decides: { path: "finance/invoices/test-bill-7.json" }, options: ["Agree new terms", "Use a lawyer or agency"],
  reasons: [{ claim: "The test cafe can pay once its season opens", kind: "for" }], provenance: { drafted_by: { kind: "agent" }, approved_by: "test-founder", approved_at: "2026-02-28T10:00:00Z", phase: "beachhead" },
  status: "decided", answer: "Agree new terms", decided_at: "2026-02-28T10:00:00Z", decided_by: "test-founder",
});
const loan = (owed = 2500, status: "proposed" | "retired" = "proposed"): Rec => rec(FinancialInstrument, {
  id: "loan-test-bill-7", status, kind: "loan", counterparty: "test-cafe-llc", principal: usd(owed), rate_percent: 6, rate_basis: "fixed", start_date: "2026-03-02", maturity_date: "2026-06-30",
  payment_schedule: [{ due: "2026-04-30", principal: usd(owed / 2) }, { due: "2026-06-30", principal: usd(owed / 2) }],
});
const contract = (owed = 2500, name = "Test Cafe", status: "requested" | "withdrawn" = "requested"): Rec => rec(Request, {
  id: requestIdFor(Contract, { type: Invoice, id: "test-bill-7-loan" }), wants: "contract", from: "9.2.4.6", raised: "2026-03-02", status, basis: ["decision-record/default-test-bill-7", "invoice/test-bill-7", "customer/test-cafe"],
  about: `Write up and get signed the agreement to repay that ${name} made. It accepts that it owes ${owed} USD on bill TEST-107 as of 2026-03-02. It pays ${owed / 2} USD on 2026-04-30 and ${owed / 2} USD on 2026-06-30, at 6 percent fixed interest a year. While it pays on time, the business does not enforce the debt.`,
});
const matter = rec(Request, {
  id: requestIdFor(LegalMatter, { type: Invoice, id: "test-bill-7" }), wants: "legal-matter", from: "9.2.4.6", raised: "2026-03-02", status: "requested", basis: ["decision-record/default-test-bill-7", "invoice/test-bill-7"],
  about: "Recover 2500 USD that Test Cafe owes on bill TEST-107, due since 2026-02-10. The business chose: Use a lawyer or agency. Its reasons: The test cafe can pay once its season opens.",
});
const says = (owed = 2500) => ({ [DEBT]: owed });

const off = givenUpOn("test-bill-7", { leaves: [contract(), loan()], says: says() }, { leaves: [contract(2000), loan(2000)], says: says(2000) });

export const example: Example = {
  business: [choice, bill, paid("test-receipt-1", "2026-02-14", 500), paid("test-receipt-2", "2026-02-20", 1000), cafe, givenUp("test-cafe")],
  then: { leaves: [contract(), loan()], says: says() },
  missing: [...[DecisionRecord, Invoice, Payment, Customer].map((input) => ({ input, set: null })), off.missing],
  notGoodEnough: [
    { input: DecisionRecord, set: { answer: undefined }, when: "the choice names no route" },
    { input: Invoice, set: { status: "disputed" }, when: "the customer disputes the bill" },
    { input: Payment, set: { invoice: undefined }, when: "the receipts name no bill" },
    { input: Customer, set: { party: undefined }, when: "nobody knows the legal party behind the customer" },
    off.notGoodEnough,
  ],
  changed: [
    { input: DecisionRecord, set: { answer: "Use a lawyer or agency" }, then: { leaves: [contract(2500, "Test Cafe", "withdrawn"), loan(2500, "retired"), matter], says: says() } },
    { input: Invoice, set: { payable_amount: usd(4500) }, then: { leaves: [contract(3000), loan(3000)], says: says(3000) } },
    { input: Payment, set: { amount: usd(1200) }, then: { leaves: [contract(1600), loan(1600)], says: says(1600) } },
    { input: Customer, set: { name: "Test Cafe and Bakery" }, then: { leaves: [contract(2500, "Test Cafe and Bakery")], says: says() } },
    off.changed,
  ],
  takenBack: [
    { input: DecisionRecord, set: { status: "withdrawn" } },
    { input: Invoice, set: { status: "void" }, then: { leaves: [], says: says(0) } },
    { input: Payment, set: { returned: { on: "2026-02-27", reason: "The test bank sent it back" } }, then: { leaves: [contract(4000), loan(4000)], says: says(4000) } },
    { input: Customer, set: null },
    off.takenBack,
  ],
  // Once the agreement is being written up, its amount and the loan stand until both sides change them.
  answered: [{ record: Request, set: { status: "approved" }, input: Payment, change: { amount: usd(1200) }, leaves: [] }],
};
