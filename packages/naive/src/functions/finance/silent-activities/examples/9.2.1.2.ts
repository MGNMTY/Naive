// 9.2.1.2: a customer whose sale is larger than the credit policy allows without asking, so a question is opened.
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Opportunity } from "../../../../records/types/opportunity.record.ts";
import { Party } from "../../../../records/types/party.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const OVER = "How far the sale is above or below the most the policy lets Naive grant";
const sale = rec(Opportunity, {
  id: "test-sale", title: "Test sale of twelve benches", account: "test-buyer", pipeline_stage: "proposal", source: "inbound", created: "2026-02-20T10:00:00Z",
  value: { amount: 9000, currency: "USD", cadence: "one-time" }, expected_close: "2026-03-20",
});
const buyer = rec(Party, { id: "test-buyer", kind: "organization", name: "Test Buyer", legal_name: "Test Buyer LLC", country: "US", identifiers: [{ scheme: "test-register", value: "TR-0042" }] });
const policy = rec(Policy, {
  id: "test-credit-policy", status: "approved", title: "Test credit policy", topic: "treasury", purpose: "Say who may pay later", scope: "Every customer", owner: "test-founder",
  rules: [{ id: "registered", text: "Give credit only to a customer whose registered name is known" }],
  limits: [{ id: "new-customer-credit", name: "Most credit for a new customer without asking", amount: { value: 5000, currency: "USD" } }],
  effective_from: "2026-01-01", review_date: "2027-01-01",
});
/** The question as it is opened. A larger sale changes what is asked, so the options and the reasons change with it. */
const question = (amount: number, reasons: readonly string[]): Rec => rec(DecisionRecord, {
  id: "credit-test-sale", question: "How much credit does Test Buyer get on Test sale of twelve benches?", status: "open", due: "2026-03-20T00:00:00Z",
  options: [`${amount} USD, the whole sale`, "5000 USD, the most the policy allows without asking", "No credit, payment in advance"],
  reasons: reasons.map((claim, n) => ({ claim, kind: n === 0 ? "for" as const : "against" as const })), provenance: { drafted_by: { kind: "agent" } },
});
const first = question(9000, ["Test Buyer LLC is registered under TR-0042", "The sale of 9000 is above the 5000 the policy allows"]);
const larger = question(12000, ["Test Buyer LLC is registered under TR-0042", "The sale of 12000 is more than twice what the policy allows"]);
const noPolicy: Rec = { ...first, value: { ...first.value, options: ["9000 USD, the whole sale", "No credit, payment in advance"], reasons: [{ claim: "Test Buyer LLC is registered under TR-0042", kind: "for" }] } };

export const example: Example = {
  business: [sale, buyer, policy],
  then: { leaves: [first], says: { [OVER]: { "test-sale": 4000 } } },
  missing: [
    { input: Opportunity, set: null },
    { input: Party, set: null },
    { input: Policy, set: null, then: { leaves: [noPolicy], says: { [OVER]: null } } },
  ],
  notGoodEnough: [
    { input: Opportunity, set: { value: undefined }, when: "the sale has no amount" },
    { input: Party, set: { legal_name: undefined }, when: "only a trading name is held" },
    { input: Policy, set: { limits: undefined }, when: "the policy sets no limit", then: { leaves: [noPolicy], says: { [OVER]: null } } },
  ],
  changed: [
    { input: Opportunity, set: { value: { amount: 12000, currency: "USD", cadence: "one-time" } }, then: { leaves: [larger], says: { [OVER]: { "test-sale": 7000 } } } },
    { input: Party, set: { identifiers: [{ scheme: "test-register", value: "TR-0077" }] }, then: { leaves: [question(9000, ["Test Buyer LLC is now registered under TR-0077", "The sale of 9000 is above the 5000 the policy allows"])], says: { [OVER]: { "test-sale": 4000 } } } },
    { input: Policy, set: { limits: [{ id: "new-customer-credit", name: "Most credit for a new customer without asking", amount: { value: 8000, currency: "USD" } }] }, then: { leaves: [{ ...first, value: { ...first.value, options: ["9000 USD, the whole sale", "8000 USD, the most the policy allows without asking", "No credit, payment in advance"], reasons: [{ claim: "Test Buyer LLC is registered under TR-0042", kind: "for" }, { claim: "The sale of 9000 is above the 8000 the policy allows", kind: "against" }] } }], says: { [OVER]: { "test-sale": 1000 } } } },
  ],
  takenBack: [
    { input: Opportunity, set: { pipeline_stage: "lost", outcome: { reason: "The test buyer went elsewhere", from: "buyer" } } },
    { input: Party, set: null },
    { input: Policy, set: { status: "retired" }, then: { leaves: [noPolicy], says: { [OVER]: null } } },
  ],
  // An answered question stands. The larger sale is a new wording beside it, which waits for the person.
  answered: [{
    record: DecisionRecord, set: { status: "decided", answer: "5000 USD, the most the policy allows without asking", decided_at: "2026-03-03T10:00:00Z", decided_by: "test-founder", provenance: { drafted_by: { kind: "agent" }, approved_by: "test-founder", approved_at: "2026-03-03T10:00:00Z", phase: "beachhead" } },
    input: Opportunity, change: { value: { amount: 12000, currency: "USD", cadence: "one-time" } }, leaves: [],
  }],
};
