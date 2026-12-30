// 9.6.1.2: three bills typed in by hand from one supplier, while the only link the business has carries payments.
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { type Example, type Rec, type Result, rec } from "../what-an-activity-writes.ts";

const SENT = "The electronic payments, each with where it stands and the reference that follows it", BY_HAND = "How many bills each supplier sent that no link brought in";
const usd = (value: number) => ({ value, currency: "USD" });
const bill = (id: string, from: { direction: "received"; supplier: string } | { direction: "issued"; customer: string }): Rec => rec(Invoice, {
  id, status: "issued", ...from, invoice_number: id.toUpperCase(), issue_date: "2026-02-02", currency: "USD", payable_amount: usd(120), lines: [{ description: "Test paper", line_amount: usd(120) }], document: { location: `test-bills/${id}.pdf`, received_on: "2026-02-04" },
});
const paid = (id: string, method: "transfer" | "cash", end_to_end_id?: string): Rec => rec(Payment, { id, direction: "outgoing", kind: "payment", status: "approved", method, amount: usd(120), value_date: "2026-02-10", ...(end_to_end_id ? { end_to_end_id } : {}) });
const BILLS = ["invoice/test-bill-1", "invoice/test-bill-2", "invoice/test-bill-3"];
const asked = (name: string, links: string, basis: string[] = ["supplier/test-paper", ...BILLS]): Rec => rec(Request, { id: requestIdFor(Connection, { type: Supplier, id: "test-paper" }), wants: "connection", about: `A link that brings in the bills of ${name} electronically. ${links}`, from: "9.6.1.2", basis, raised: "2026-03-02", status: "requested" });
const BANK = "The links in place are Test Bank, and none of them brings in bills.";
const sent = { "test-payment-1": { status: "approved", reference: "TEST-E2E-1" } }, byHand = { "test-paper": 3 };
const then = (leaves: readonly Rec[], payments: unknown = sent, bills: unknown = byHand): Result => ({ leaves, says: { [SENT]: payments, [BY_HAND]: bills } });
const first = asked("Test Paper", BANK);

export const example: Example = {
  business: [
    rec(Supplier, { id: "test-paper", name: "Test Paper", supplies: ["Test paper"], status: "approved" }),
    rec(Connection, {
      id: "test-bank-link", cluster: "test-banking", system: "Test Bank", status: "connected", authoritative_for: [{ record: "payment", attribute: "*" }], sync: { direction: "both" }, access: { reads: [], writes: [] }, events: [],
      external_id: { field: "end_to_end_id", provenance: true, last_synced: null }, actions: [{ id: "pay", kind: "payment", approval: "test-founder" }], idempotency: { key: "end_to_end_id", retries: { max: 3 }, reconciliation: { cadence: "daily", compares: "Test payments sent against the test bank's list" } },
      exit: { deletion: "On request", export: "A test file", disconnect: "In the test bank's settings" }, failure: { stale: [], blocks: [], degrades: [] },
    }),
    ...["1", "2", "3"].map((n) => bill(`test-bill-${n}`, { direction: "received", supplier: "test-paper" })), bill("test-sale-1", { direction: "issued", customer: "test-buyer" }),
    paid("test-payment-1", "transfer", "TEST-E2E-1"), paid("test-payment-2", "cash"),
  ],
  then: then([first]),
  missing: [
    { input: Supplier, set: null, then: then([asked("test-paper", BANK, BILLS)]) },
    { input: Connection, set: null },
    { input: Invoice, set: null, then: then([], sent, null) },
    { input: Payment, set: null, then: then([first], null) },
  ],
  notGoodEnough: [
    { input: Supplier, set: { status: "candidate" }, when: "the supplier is not approved yet", then: then([]) },
    { input: Connection, set: { status: "failing" }, when: "the link does not work at the moment", then: then([first]) },
    { input: Invoice, set: { document: { location: "test-bills/copy.pdf" } }, when: "a bill does not say when it came in", then: then([first]) },
    { input: Payment, set: { end_to_end_id: undefined }, when: "a payment has no reference", then: then([first], { "test-payment-1": { status: "approved", reference: null } }) },
    { input: Payment, set: { status: "submitted" }, when: "nobody has approved the payment yet", then: then([first], { "test-payment-1": { status: "submitted", reference: "TEST-E2E-1" } }) },
  ],
  changed: [
    { input: Supplier, set: { name: "Test Paper and Card" }, then: then([asked("Test Paper and Card", BANK)]) },
    { input: Connection, set: { system: "Test Savings Bank" }, then: then([asked("Test Paper", "The links in place are Test Savings Bank, and none of them brings in bills.")]) },
    { input: Invoice, set: { issue_date: "2026-02-03" }, then: then([first]) },
    { input: Payment, set: { status: "fulfilled" }, then: then([first], { "test-payment-1": { status: "fulfilled", reference: "TEST-E2E-1" } }) },
  ],
  takenBack: [
    { input: Supplier, set: { status: "retired" }, then: then([]) },
    { input: Connection, set: { status: "revoked" }, then: then([asked("Test Paper", "No link is in place.")]) },
    { input: Invoice, set: { status: "void" }, then: then([], sent, null) },
    { input: Payment, set: { status: "cancelled" }, then: then([first], { "test-payment-1": { status: "cancelled", reference: "TEST-E2E-1" } }) },
  ],
  answered: [{ record: Request, set: { status: "approved" }, input: Connection, change: { system: "Test Savings Bank" }, leaves: [] }],
};
