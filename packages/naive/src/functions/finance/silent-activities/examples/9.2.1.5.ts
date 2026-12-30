// 9.2.1.5: a customer with 5000 USD of credit is looked at again. One bill was paid late, one is late now and one is not
// due yet, so the business asks a person whether to keep, raise, lower or stop the credit.
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Interaction } from "../../../../records/types/interaction.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { givenUp, givenUpOn } from "./a-bill-given-up.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const OWES = "What the customer owes today and how much of it is late", BOUGHT = "How much they bought on credit each year", MOST = "The most they have owed at one time";
const usd = (value: number) => ({ value, currency: "USD" });
const bill = (id: string, issue_date: string, due_date: string, amount: number): Rec => rec(Invoice, {
  id, direction: "issued", status: "issued", customer: "test-buyer", issue_date, due_date, currency: "USD", payable_amount: usd(amount), lines: [{ description: "Test benches", line_amount: usd(amount) }],
});
const receipt = rec(Payment, { id: "test-receipt-1", direction: "incoming", kind: "payment", status: "fulfilled", invoice: "test-bill-1", value_date: "2025-12-11", amount: usd(2000), money_account: "test-account" });
const earlier = rec(DecisionRecord, {
  id: "credit-test-buyer", question: "How much credit does test-buyer get?", status: "decided", answer: "5000 USD", decided_at: "2025-10-20T10:00:00Z", decided_by: "test-founder",
  reasons: [{ claim: "Two trade references spoke well of the test buyer", kind: "for" }],
  provenance: { drafted_by: { kind: "agent" }, approved_by: "test-founder", approved_at: "2025-10-20T10:00:00Z", phase: "beachhead" },
});
const call = rec(Interaction, { id: "test-call-1", happened_at: "2026-02-25T15:00:00Z", kind: "call", about: "Test bill 2 is late", customer: "test-buyer", outcome: "The test buyer waits for a grant that comes in March" });
const policy = rec(Policy, {
  id: "test-credit-policy", status: "approved", title: "Test credit policy", topic: "treasury", purpose: "Say who may pay later", scope: "Every customer", owner: "test-founder",
  rules: [{ id: "late", text: "Look again at any customer more than 14 days late" }], effective_from: "2025-01-01", review_date: "2027-01-01",
});

type Claim = readonly [claim: string, kind: "for" | "against" | "context"];
const LATE: Claim = ["Test bill 2 of 3000 USD was due on 2026-02-09 and is not paid", "against"], PAID: Claim = ["Test bill 1, due on 2025-12-01, was paid on 2025-12-11", "context"];
const SAID: Claim = ["The test buyer waits for a grant that comes in March", "for"], RULE: Claim = ["The policy asks for another look once a customer is more than 14 days late", "against"];
const HAS = "What credit should test-buyer have from now on? Today it is 5000 USD.", NONE = "What credit should test-buyer have from now on? No limit is on record.";
const review = (question: string, ...claims: readonly Claim[]): Rec => rec(DecisionRecord, {
  id: "credit-review-test-buyer-2026-03", question, status: "open", options: ["Keep the credit", "Raise the credit", "Lower the credit", "Stop the credit"],
  reasons: claims.map(([claim, kind]) => ({ claim, kind })), provenance: { drafted_by: { kind: "agent" } },
});
const figures = (owes = 4000, late = 3000, most = 4000) => ({ [OWES]: { "test-buyer": { owes, late } }, [BOUGHT]: { "test-buyer": { 2025: 2000, 2026: 4000 } }, [MOST]: { "test-buyer": most } });
const notLate = { set: { due_date: "2026-03-20" }, then: { leaves: [review(HAS, ["No bill is late, and the next is due on 2026-03-20", "for"], SAID, RULE)], says: figures(4000, 0) } };
const noRule = { leaves: [review(HAS, LATE, PAID, SAID)], says: figures() };

const off = givenUpOn("test-bill-2", { leaves: [review(HAS, LATE, PAID, SAID, RULE)], says: figures() }, { leaves: [review(HAS, ["2500 USD of test bill 2 was due on 2026-02-09 and is not paid", "against"], PAID, SAID, RULE)], says: figures(3500, 2500) });

export const example: Example = {
  business: [bill("test-bill-1", "2025-11-01", "2025-12-01", 2000), bill("test-bill-2", "2026-01-10", "2026-02-09", 3000), bill("test-bill-3", "2026-02-20", "2026-03-22", 1000), receipt, earlier, call, policy, givenUp("test-buyer")],
  then: { leaves: [review(HAS, LATE, PAID, SAID, RULE)], says: figures() },
  missing: [
    { input: Invoice, set: null },
    { input: Payment, set: null },
    { input: DecisionRecord, set: null, then: { leaves: [review(NONE, LATE, PAID, SAID, RULE)], says: figures() } },
    { input: Interaction, set: null, then: { leaves: [review(HAS, LATE, PAID, ["Nobody has asked the test buyer why the bill is late", "context"], RULE)], says: figures() } },
    { input: Policy, set: null, then: noRule },
    off.missing,
  ],
  notGoodEnough: [
    { input: Invoice, set: { due_date: undefined }, when: "the bill has no due date", then: { leaves: [review(HAS, ["Three test bills have no due date, so none of them counts as late", "context"], SAID, RULE)], says: figures(4000, 0) } },
    { input: Payment, set: { invoice: undefined }, when: "the receipt names no bill" },
    { input: DecisionRecord, set: { answer: "Yes, give them some credit" }, when: "the earlier answer states no limit", then: { leaves: [review(NONE, LATE, PAID, SAID, RULE)], says: figures() } },
    { input: Interaction, set: { outcome: undefined }, when: "the note does not say what the customer said", then: { leaves: [review(HAS, LATE, PAID, RULE)], says: figures() } },
    { input: Policy, set: { rules: [{ id: "tone", text: "Always write to a customer politely" }] }, when: "the policy does not cover the case", then: noRule },
    off.notGoodEnough,
  ],
  changed: [
    { input: Invoice, ...notLate },
    { input: Payment, set: { amount: usd(1000) }, then: { leaves: [review(HAS, LATE, ["Only 1000 USD of the 2000 USD on test bill 1 was paid", "against"], SAID, RULE)], says: figures(5000, 4000, 5000) } },
    { input: DecisionRecord, set: { reasons: [{ claim: "The test buyer was promised 45 days to pay", kind: "context" }] }, then: { leaves: [review(HAS, LATE, PAID, ["The test buyer was promised 45 days to pay", "context"], SAID, RULE)], says: figures() } },
    { input: Interaction, set: { outcome: "The test buyer cannot say when they will pay" }, then: { leaves: [review(HAS, LATE, PAID, ["The test buyer cannot say when they will pay", "against"], RULE)], says: figures() } },
    { input: Policy, set: { rules: [{ id: "late", text: "Stop the credit of any customer more than 20 days late" }] }, then: { leaves: [review(HAS, LATE, PAID, SAID, ["The policy stops credit after 20 days late, and test bill 2 is 21 days late", "against"])], says: figures() } },
    off.changed,
  ],
  takenBack: [
    { input: Invoice, set: { status: "void" }, then: { leaves: [], says: { [OWES]: {}, [BOUGHT]: {}, [MOST]: {} } } },
    { input: Payment, set: { returned: { on: "2026-02-20", reason: "The test bank sent it back" } }, then: { leaves: [review(HAS, LATE, ["The payment of test bill 1 was sent back, so 2000 USD more is owed", "against"], SAID, RULE)], says: figures(6000, 5000, 6000) } },
    { input: DecisionRecord, set: { status: "withdrawn" }, then: { leaves: [review(NONE, LATE, PAID, SAID, RULE)], says: figures() } },
    { input: Interaction, set: null, then: { leaves: [review(HAS, LATE, PAID, RULE)], says: figures() } },
    { input: Policy, set: { status: "retired" }, then: noRule },
    off.takenBack,
  ],
  // The answer a person gave stands when the bills change after it. The next review looks at the customer again.
  answered: [{
    record: DecisionRecord, set: { status: "decided", answer: "Lower the credit", decided_at: "2026-03-03T10:00:00Z", decided_by: "test-founder", provenance: { drafted_by: { kind: "agent" }, approved_by: "test-founder", approved_at: "2026-03-03T10:00:00Z", phase: "beachhead" } },
    input: Invoice, change: notLate.set, leaves: [],
  }],
};
