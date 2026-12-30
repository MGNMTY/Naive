// 9.2.4.3: a late customer agrees to pay in two parts, which the policy allows, and asks for a discount, which it does not.
// The plan goes on the bill, the signed terms are asked for, and the discount waits for a person.
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { Contract } from "../../../../records/types/contract.record.ts";
import { Customer } from "../../../../records/types/customer.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Interaction } from "../../../../records/types/interaction.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { givenUp, givenUpOn } from "./a-bill-given-up.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const COVERS = "The amount overdue that the arrangement covers";
const usd = (value: number) => ({ value, currency: "USD" });
const bill = rec(Invoice, {
  id: "test-bill-7", direction: "issued", status: "issued", customer: "test-cafe", invoice_number: "TEST-107", issue_date: "2026-01-11", due_date: "2026-02-10", currency: "USD",
  lines: [{ description: "Twelve test benches", line_amount: usd(4000) }], payable_amount: usd(4000),
});
const paid = (id: string, value_date: string, amount: number): Rec => rec(Payment, { id, direction: "incoming", kind: "payment", status: "fulfilled", invoice: "test-bill-7", value_date, requested_execution_date: value_date, amount: usd(amount), money_account: "test-account" });
const cafe = rec(Customer, { id: "test-cafe", name: "Test Cafe", party: "test-cafe-llc" });
const call = rec(Interaction, { id: "test-call-5", happened_at: "2026-02-26T15:00:00Z", kind: "call", direction: "inbound", about: "The late test bill", customer: "test-cafe", by: "test-seller", outcome: "Pay in two parts in March, with 200 USD off" });
const policy = rec(Policy, {
  id: "test-late-policy", status: "approved", title: "Test policy on late payers", topic: "treasury", purpose: "Say what happens when a customer pays late", scope: "Every customer", owner: "test-founder",
  rules: [{ id: "missed", text: "When a payment is missed, the whole amount is due at once" }],
  limits: [{ id: "more-time", name: "Most a late customer gets without asking", text: "30 more days to pay and no discount" }],
  effective_from: "2026-01-01", review_date: "2027-01-01",
});
const ASKS = "Pay in two parts in March, with 200 USD off", LIMIT = "30 more days to pay and no discount";
type Said = { readonly owed?: number; readonly due?: string; readonly paid?: number; readonly name?: string; readonly asks?: string; readonly limit?: string | null };
const question = ({ owed = 2500, due = "2026-02-10", paid: got = 1500, name = "Test Cafe", asks = ASKS, limit = LIMIT }: Said = {}): Rec => rec(DecisionRecord, {
  id: "terms-test-bill-7", status: "open", decides: { path: "finance/invoices/test-bill-7.json" },
  question: limit === null ? `What does ${name} get on bill TEST-107?` : `What does ${name} get on bill TEST-107 beyond what the policy allows?`,
  options: [`What the customer asks for: ${asks}`, limit === null ? "No more time and no discount" : `Only what the policy allows: ${limit}`],
  reasons: [{ claim: `${owed} USD has been owed since ${due}`, kind: "against" }, got ? { claim: `The customer has paid ${got} USD, the last of it on 2026-02-20`, kind: "for" } : { claim: "No payment has stayed in the bank", kind: "against" }],
  provenance: { drafted_by: { kind: "agent" } },
});
const contract = (owed = 2500, name = "Test Cafe"): Rec => rec(Request, {
  id: requestIdFor(Contract, { type: Invoice, id: "test-bill-7-payment-plan" }), wants: "contract", from: "9.2.4.3", raised: "2026-03-02", status: "requested", basis: ["invoice/test-bill-7", "customer/test-cafe", "interaction/test-call-5"],
  about: `Write up and get signed what ${name} agreed. It owes ${owed} USD on bill TEST-107 and pays ${owed / 2} USD on 2026-03-16 and ${owed / 2} USD on 2026-03-30. When a payment is missed, the whole amount is due at once. The customer may still ask for other terms or dispute the bill.`,
});
const plan = (owed = 2500, total = 4000): Rec => ({ ...bill, value: { ...bill.value, payable_amount: usd(total), installments: [{ due_date: "2026-03-16", amount: usd(owed / 2) }, { due_date: "2026-03-30", amount: usd(owed / 2) }] } });
const says = (owed = 2500) => ({ [COVERS]: { "test-bill-7": owed } });
// With nothing that says what may be given without asking, no plan is agreed before a person answers.
const noPolicy = { leaves: [question({ limit: null })], says: says() };

const off = givenUpOn("test-bill-7", { leaves: [question(), contract(), plan()], says: says() }, { leaves: [question({ owed: 2000 }), contract(2000), plan(2000)], says: says(2000) });

export const example: Example = {
  business: [bill, paid("test-receipt-1", "2026-02-14", 500), paid("test-receipt-2", "2026-02-20", 1000), cafe, call, policy, givenUp("test-cafe")],
  then: { leaves: [question(), contract(), plan()], says: says() },
  missing: [{ input: Invoice, set: null }, { input: Payment, set: null }, { input: Customer, set: null }, { input: Interaction, set: null }, { input: Policy, set: null, then: noPolicy }, off.missing],
  notGoodEnough: [
    { input: Invoice, set: { status: "disputed" }, when: "the customer disputes the bill" },
    { input: Payment, set: { invoice: undefined }, when: "the receipts name no bill" },
    { input: Customer, set: { party: undefined }, when: "nobody knows the legal party behind the customer" },
    { input: Interaction, set: { outcome: undefined }, when: "the note does not say what the customer asks for" },
    { input: Policy, set: { limits: undefined }, when: "the policy sets no limit", then: noPolicy },
    off.notGoodEnough,
  ],
  changed: [
    { input: Invoice, set: { due_date: "2026-01-31" }, then: { leaves: [question({ due: "2026-01-31" })], says: says() } },
    { input: Invoice, set: { payable_amount: usd(4400) }, then: { leaves: [question({ owed: 2900 }), contract(2900), plan(2900, 4400)], says: says(2900) } },
    { input: Payment, set: { amount: usd(1200) }, then: { leaves: [question({ owed: 1600, paid: 2400 }), contract(1600), plan(1600)], says: says(1600) } },
    { input: Customer, set: { name: "Test Cafe and Bakery" }, then: { leaves: [question({ name: "Test Cafe and Bakery" }), contract(2500, "Test Cafe and Bakery")], says: says() } },
    { input: Interaction, set: { outcome: "Pay in two parts in March, with 100 USD off" }, then: { leaves: [question({ asks: "Pay in two parts in March, with 100 USD off" })], says: says() } },
    { input: Policy, set: { limits: [{ id: "more-time", name: "Most a late customer gets without asking", text: "60 more days to pay and no discount" }] }, then: { leaves: [question({ limit: "60 more days to pay and no discount" })], says: says() } },
    off.changed,
  ],
  takenBack: [
    { input: Invoice, set: { status: "void" }, then: { leaves: [], says: { [COVERS]: {} } } },
    { input: Payment, set: { returned: { on: "2026-02-27", reason: "The test bank sent it back" } }, then: { leaves: [question({ owed: 4000, paid: 0 }), contract(4000), plan(4000)], says: says(4000) } },
    { input: Customer, set: null },
    { input: Interaction, set: null },
    { input: Policy, set: { status: "retired" }, then: noPolicy },
    off.takenBack,
  ],
  answered: [
    { record: DecisionRecord, set: { status: "decided", answer: "Only what the policy allows: 30 more days to pay and no discount", decided_at: "2026-03-03T10:00:00Z", decided_by: "test-founder", provenance: { drafted_by: { kind: "agent" }, approved_by: "test-founder", approved_at: "2026-03-03T10:00:00Z", phase: "beachhead" } }, input: Interaction, change: { outcome: "Pay in two parts in March, with 100 USD off" }, leaves: [] },
    // Once the terms are being written up, the plan and the request stand. Only the question that is still open follows the new amount.
    { record: Request, set: { status: "approved" }, input: Payment, change: { amount: usd(1200) }, leaves: [question({ owed: 1600, paid: 2400 })] },
  ],
};
