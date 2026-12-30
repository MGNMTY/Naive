// 9.2.1.4: the credit checks coming up. Two new customers may buy, a small sale in March and a large one in April. The
// third sale is to a customer the business already has, so it needs no first check.
import { Opportunity } from "../../../../records/types/opportunity.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const CHECKS = "How many new customers will need each kind of credit check, month by month", UNPLACED = "Which open sales have no amount or closing date, so their check cannot be placed yet";
const usd = (amount: number) => ({ amount, currency: "USD", cadence: "one-time" as const });
const sale = (id: string, account: string, amount: number, expected_close: string, customer?: string): Rec => rec(Opportunity, {
  id, title: `Test sale to ${account}`, account, ...(customer ? { customer } : {}), pipeline_stage: "proposal", source: "inbound", created: "2026-02-20T10:00:00Z", value: usd(amount), expected_close,
});
const band = (id: string, name: string, value: number) => ({ id, name, amount: { value, currency: "USD" } });
const policy = rec(Policy, {
  id: "test-credit-policy", status: "approved", title: "Test credit policy", topic: "treasury", purpose: "Say who is checked before they may pay later", scope: "Every new customer", owner: "test-founder",
  rules: [{ id: "small", text: "A small check needs one trade reference" }, { id: "large", text: "A large check needs the last full accounts" }],
  limits: [band("small", "Small check, up to this sale", 1000), band("large", "Large check, up to this sale", 20000)], effective_from: "2026-01-01", review_date: "2027-01-01",
});
const says = (checks: unknown, unplaced: unknown = []) => ({ leaves: [], says: { [CHECKS]: checks, [UNPLACED]: unplaced } });

export const example: Example = {
  business: [sale("test-sale-small", "test-buyer", 800, "2026-03-20"), sale("test-sale-large", "test-buyer-2", 9000, "2026-04-15"), sale("test-sale-again", "test-buyer-3", 700, "2026-03-25", "test-buyer-3"), policy],
  then: says({ "2026-03": { small: 1 }, "2026-04": { large: 1 } }),
  missing: [{ input: Opportunity, set: null }, { input: Policy, set: null }],
  notGoodEnough: [
    { input: Opportunity, set: { expected_close: null }, when: "the sale has no closing date", then: says({}, ["test-sale-large", "test-sale-small"]) },
    { input: Policy, set: { rules: [{ id: "care", text: "Give credit with care" }] }, when: "the policy does not say what evidence is needed", then: says({ "2026-03": { small: 1 }, "2026-04": { large: 1 } }) },
  ],
  changed: [
    { input: Opportunity, set: { value: usd(5000) }, then: says({ "2026-03": { large: 1 }, "2026-04": { large: 1 } }) },
    { input: Policy, set: { limits: [band("small", "Small check, up to this sale", 500), band("large", "Large check, up to this sale", 20000)] }, then: says({ "2026-03": { large: 1 }, "2026-04": { large: 1 } }) },
  ],
  takenBack: [
    { input: Opportunity, set: { pipeline_stage: "lost" }, then: says({}) },
    { input: Policy, set: { status: "retired" } },
  ],
};
