// 9.7.4.4: 100000 USD placed with two borrowers, one of them over the 50000 the policy allows with leave to stay over
// until the end of April. Nothing is stored.
import { FinancialInstrument } from "../../../../records/types/financial-instrument.record.ts";
import { PolicyException } from "../../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { type Example, type Rec, type Result, rec } from "../what-an-activity-writes.ts";

const HELD = "How much is held with each borrower, and its share of everything invested", OVER = "How far each borrower is over or under the limit";
const LEAVE = "Leave to stay over the limit, and until when";
const usd = (value: number) => ({ value, currency: "USD" });
const holding = (id: string, counterparty: string, amount: number): Rec => rec(FinancialInstrument, { id, status: "active", kind: "investment", counterparty, principal: usd(amount), maturity_date: "2026-09-30" });
const limit = (amount: number) => [{ id: "one-borrower", name: "Most with one borrower", amount: usd(amount) }];
const business = [
  holding("test-bond-1", "test-borrower-a", 40000), holding("test-bond-2", "test-borrower-a", 20000), holding("test-bond-3", "test-borrower-b", 30000), holding("test-bond-4", "test-borrower-b", 10000),
  rec(Policy, { id: "test-investment-policy", status: "approved", title: "Test investment policy", topic: "treasury", purpose: "Spread the risk", scope: "All investments", owner: "test-founder", rules: [{ id: "spread", text: "Do not place too much with one borrower" }], limits: limit(50000), effective_from: "2026-01-01", review_date: "2027-01-01" }),
  rec(PolicyException, { id: "test-leave", status: "approved", policy: "test-investment-policy", requested_by: "test-treasurer", reason: "The test bond ends in the spring", approver: "test-founder", expires: "2026-04-30" }),
];
const first: Result = { leaves: [], says: {
  [HELD]: { "test-borrower-a": { held: 60000, share: 0.6 }, "test-borrower-b": { held: 40000, share: 0.4 } },
  [OVER]: { "test-borrower-a": 10000, "test-borrower-b": -10000 }, [LEAVE]: { "test-leave": "2026-04-30" },
} };
const but = (says: Result["says"]): Result => ({ leaves: [], says: { ...first.says, ...says } });
const noLimit = but({ [OVER]: null, [LEAVE]: null }), noLeave = but({ [LEAVE]: {} });

export const example: Example = {
  business,
  then: first,
  missing: [{ input: FinancialInstrument, set: null }, { input: Policy, set: null, then: noLimit }, { input: PolicyException, set: null, then: noLeave }],
  notGoodEnough: [
    { input: FinancialInstrument, set: { principal: undefined }, when: "nothing says how much was placed" },
    { input: Policy, set: { limits: [{ id: "one-borrower", name: "Most with one borrower", text: "A sensible share" }] }, when: "the limit can be read two ways", then: noLimit },
    { input: PolicyException, set: { approver: undefined }, when: "nobody is named as having given leave", then: noLeave },
  ],
  changed: [
    { input: FinancialInstrument, set: { principal: usd(30000) }, then: but({ [HELD]: { "test-borrower-a": { held: 60000, share: 0.5 }, "test-borrower-b": { held: 60000, share: 0.5 } }, [OVER]: { "test-borrower-a": 10000, "test-borrower-b": 10000 } }) },
    { input: Policy, set: { limits: limit(45000) }, then: but({ [OVER]: { "test-borrower-a": 15000, "test-borrower-b": -5000 } }) },
    { input: PolicyException, set: { expires: "2026-03-31" }, then: but({ [LEAVE]: { "test-leave": "2026-03-31" } }) },
  ],
  takenBack: [
    { input: FinancialInstrument, set: { status: "retired" }, then: but({ [HELD]: {}, [OVER]: {} }) },
    { input: Policy, set: { status: "retired" }, then: noLimit },
    { input: PolicyException, set: { status: "cancelled" }, then: noLeave },
  ],
};
