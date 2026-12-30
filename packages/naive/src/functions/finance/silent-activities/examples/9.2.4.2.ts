// 9.2.4.2: a bill twenty days late and partly paid. The question is what to do next, among the steps the policy names.
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Interaction } from "../../../../records/types/interaction.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { givenUp, givenUpOn } from "./a-bill-given-up.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const OWED = "What is still owed on each overdue bill", LATE = "How long each bill has been overdue", USUAL = "How late the customer usually pays";
const usd = (value: number) => ({ value, currency: "USD" });
const bill = rec(Invoice, {
  id: "test-bill-7", direction: "issued", status: "issued", customer: "test-cafe", invoice_number: "TEST-107", issue_date: "2026-01-11", due_date: "2026-02-10", currency: "USD",
  lines: [{ description: "Twelve test benches", line_amount: usd(4000) }], payable_amount: usd(4000),
});
const paid = (id: string, value_date: string, amount: number): Rec => rec(Payment, { id, direction: "incoming", kind: "payment", status: "fulfilled", invoice: "test-bill-7", value_date, requested_execution_date: value_date, amount: usd(amount), money_account: "test-account" });
const call = rec(Interaction, { id: "test-call-4", happened_at: "2026-02-24T15:00:00Z", kind: "call", direction: "outbound", about: "The late test bill", customer: "test-cafe", by: "test-seller", outcome: "Will pay the rest when the test season opens" });
const policy = rec(Policy, {
  id: "test-late-policy", status: "approved", title: "Test policy on late payers", topic: "treasury", purpose: "Say what happens when a customer pays late", scope: "Every customer", owner: "test-founder",
  rules: [{ id: "remind", text: "Send a reminder" }, { id: "call", text: "Call and agree a date" }, { id: "plan", text: "Offer a plan to pay in parts" }],
  effective_from: "2026-01-01", review_date: "2027-01-01",
});
const STEPS = ["Send a reminder", "Call and agree a date", "Offer a plan to pay in parts"];
const USUALLY = ["Send a reminder", "Call the customer", "Offer a plan to pay", "Pass it on to somebody who collects debts"];
const question = (owed: number, due: string, said: string | null, options: readonly string[]): Rec => rec(DecisionRecord, {
  id: "overdue-test-bill-7", question: `What do we do next about bill TEST-107 to test-cafe, which was due on ${due}?`, status: "open", decides: { path: "finance/invoices/test-bill-7.json" }, options: [...options],
  reasons: [
    { claim: `${owed} USD is still owed and was due on ${due}`, kind: "for" },
    said === null ? { claim: "Nobody has looked at what the customer said", kind: "context" } : { claim: `The customer said: ${said}`, kind: "against" },
  ],
  provenance: { drafted_by: { kind: "agent" } },
});
const SAID = "Will pay the rest when the test season opens", NOW = "Has closed the test cafe until May";
const says = (owed: number, late = 20, usual: number | null = 7) => ({ [OWED]: { "test-bill-7": owed }, [LATE]: { "test-bill-7": late }, [USUAL]: usual });
const noWord = { leaves: [question(2500, "2026-02-10", null, ["Send a reminder"])], says: says(2500) };
const noPolicy = { leaves: [question(2500, "2026-02-10", SAID, USUALLY)], says: says(2500) };

const off = givenUpOn("test-bill-7", { leaves: [question(2500, "2026-02-10", SAID, STEPS)], says: says(2500) }, { leaves: [question(2000, "2026-02-10", SAID, STEPS)], says: says(2000) });

export const example: Example = {
  business: [bill, paid("test-receipt-1", "2026-02-14", 500), paid("test-receipt-2", "2026-02-20", 1000), call, policy, givenUp("test-cafe")],
  then: { leaves: [question(2500, "2026-02-10", SAID, STEPS)], says: says(2500) },
  anotherDay: { now: "2026-03-09T09:00:00Z", then: { leaves: [question(2500, "2026-02-10", SAID, STEPS)], says: says(2500, 27) } },
  missing: [{ input: Invoice, set: null }, { input: Payment, set: null }, { input: Interaction, set: null, then: noWord }, { input: Policy, set: null, then: noPolicy }, off.missing],
  notGoodEnough: [
    { input: Invoice, set: { due_date: undefined }, when: "the bill does not say when it is due" },
    { input: Payment, set: { invoice: undefined }, when: "the receipts name no bill" },
    { input: Interaction, set: { outcome: undefined }, when: "the note does not say what the customer promised", then: noWord },
    { input: Policy, set: { status: "draft" }, when: "the policy is only a draft", then: noPolicy },
    off.notGoodEnough,
  ],
  changed: [
    { input: Invoice, set: { due_date: "2026-01-31" }, then: { leaves: [question(2500, "2026-01-31", SAID, STEPS)], says: says(2500, 30, 17) } },
    { input: Payment, set: { amount: usd(1200) }, then: { leaves: [question(1600, "2026-02-10", SAID, STEPS)], says: says(1600) } },
    { input: Interaction, set: { outcome: NOW }, then: { leaves: [question(2500, "2026-02-10", NOW, STEPS)], says: says(2500) } },
    { input: Policy, set: { rules: [{ id: "call", text: "Call and agree a date" }] }, then: { leaves: [question(2500, "2026-02-10", SAID, ["Call and agree a date"])], says: says(2500) } },
    off.changed,
  ],
  takenBack: [
    { input: Invoice, set: { status: "void" } },
    { input: Payment, set: { returned: { on: "2026-02-27", reason: "The test bank sent it back" } }, then: { leaves: [question(4000, "2026-02-10", SAID, STEPS)], says: says(4000, 20, null) } },
    { input: Interaction, set: null, then: noWord },
    { input: Policy, set: { status: "retired" }, then: noPolicy },
    off.takenBack,
  ],
  answered: [{ record: DecisionRecord, set: { status: "decided", answer: "Call and agree a date", decided_at: "2026-03-03T10:00:00Z", decided_by: "test-founder", provenance: { drafted_by: { kind: "agent" }, approved_by: "test-founder", approved_at: "2026-03-03T10:00:00Z", phase: "beachhead" } }, input: Interaction, change: { outcome: NOW }, leaves: [] }],
};
